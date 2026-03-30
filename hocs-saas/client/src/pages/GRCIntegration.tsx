import { useState } from "react";
import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle, Check, CheckCircle2, Code2, Copy, ExternalLink,
  Eye, EyeOff, Globe, Key, Loader2, Plus, RefreshCw, Shield, Trash2, Webhook, Zap
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

// ─── Webhook event types ───────────────────────────────────────────────────────
const WEBHOOK_EVENTS = [
  { id: "assessment.completed", label: "Assessment Completed", desc: "Fired when an assessment is closed and results are available." },
  { id: "assessment.created", label: "Assessment Created", desc: "Fired when a new assessment is launched." },
  { id: "action_plan.created", label: "Action Plan Created", desc: "Fired when a new action plan is generated." },
  { id: "action_plan.updated", label: "Action Plan Updated", desc: "Fired when an action plan status changes." },
  { id: "member.invited", label: "Member Invited", desc: "Fired when a new team member is invited." },
  { id: "member.joined", label: "Member Joined", desc: "Fired when an invitation is accepted." },
  { id: "pulse.created", label: "Pulse Survey Created", desc: "Fired when a pulse survey is launched." },
  { id: "score.threshold_breached", label: "Score Threshold Breached", desc: "Fired when an overall score drops below a configured threshold." },
  { id: "risk.critical_detected", label: "Critical Risk Detected", desc: "Fired when a critical risk pattern is identified." },
];

// ─── REST API Docs ─────────────────────────────────────────────────────────────
function RestApiDocs({ orgId }: { orgId: number }) {
  const [copied, setCopied] = useState<string | null>(null);

  function copy(text: string, key: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  const baseUrl = window.location.origin;

  const endpoints = [
    {
      method: "GET", path: `/api/v1/orgs/${orgId}/assessments`,
      desc: "List all assessments with status and response counts.",
      response: `{ "data": [{ "id": 1, "title": "Q1 2025", "status": "closed", "responseCount": 42 }] }`,
    },
    {
      method: "GET", path: `/api/v1/orgs/${orgId}/results/{assessmentId}`,
      desc: "Retrieve full assessment results including dimension scores, risk patterns, and maturity level.",
      response: `{ "overallScore": 68.4, "maturityLevel": "developing", "dimensions": [...], "riskPatterns": [...] }`,
    },
    {
      method: "GET", path: `/api/v1/orgs/${orgId}/action-plans`,
      desc: "List all action plans with status, priority, and assigned owners.",
      response: `{ "data": [{ "id": 1, "title": "...", "status": "in_progress", "priority": "high" }] }`,
    },
    {
      method: "POST", path: `/api/v1/orgs/${orgId}/webhooks`,
      desc: "Register a new webhook endpoint for event notifications.",
      response: `{ "id": 42, "url": "https://...", "events": ["assessment.completed"], "secret": "whsec_..." }`,
    },
    {
      method: "GET", path: `/api/v1/orgs/${orgId}/compliance/eu-ai-act`,
      desc: "Retrieve EU AI Act article readiness scores (Articles 4, 9, 14, 26).",
      response: `{ "articles": [{ "article": "Art. 4", "readiness": "partial", "score": 62 }] }`,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-xl border bg-muted/30 space-y-2">
        <p className="text-sm font-semibold flex items-center gap-2"><Code2 className="h-4 w-4 text-teal-600" /> Base URL</p>
        <div className="flex items-center gap-2">
          <code className="text-xs bg-background border rounded px-2 py-1 flex-1 font-mono">{baseUrl}/api/v1</code>
          <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => copy(`${baseUrl}/api/v1`, "base")}>
            {copied === "base" ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">All requests require <code className="bg-background border rounded px-1">Authorization: Bearer &lt;API_KEY&gt;</code> header. Generate your API key in Organisation Settings.</p>
      </div>

      <div className="space-y-3">
        {endpoints.map((ep, i) => (
          <div key={i} className="rounded-xl border overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-2.5 bg-muted/30 border-b">
              <Badge className={`text-xs font-mono shrink-0 ${ep.method === "GET" ? "bg-blue-100 text-blue-700 border-blue-200" : "bg-green-100 text-green-700 border-green-200"}`}>
                {ep.method}
              </Badge>
              <code className="text-xs font-mono flex-1 truncate">{ep.path}</code>
              <Button size="sm" variant="ghost" className="h-6 px-2 shrink-0" onClick={() => copy(`${baseUrl}${ep.path}`, `ep${i}`)}>
                {copied === `ep${i}` ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
              </Button>
            </div>
            <div className="px-4 py-3 space-y-2">
              <p className="text-xs text-muted-foreground">{ep.desc}</p>
              <details className="group">
                <summary className="text-xs text-teal-700 cursor-pointer select-none">Example response</summary>
                <pre className="mt-2 text-xs bg-muted rounded p-2 overflow-x-auto font-mono">{ep.response}</pre>
              </details>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-2">
        <p className="text-sm font-semibold flex items-center gap-2"><ExternalLink className="h-4 w-4 text-blue-600" /> Full API Reference</p>
        <p className="text-xs text-muted-foreground">Complete OpenAPI 3.0 specification available. Contact <a href="mailto:info@theraicenter.org" className="text-blue-700 underline">info@theraicenter.org</a> to request API credentials and the full Swagger documentation.</p>
      </div>
    </div>
  );
}

// ─── Pre-built Connectors ──────────────────────────────────────────────────────
function PrebuiltConnectors() {
  const connectors = [
    {
      name: "ServiceNow GRC",
      logo: "SN",
      color: "bg-green-100 text-green-800",
      status: "available",
      desc: "Bi-directional sync with ServiceNow GRC module. HOCS risk patterns are mapped to ServiceNow risk taxonomy. Assessment results automatically populate risk records.",
      features: ["Risk pattern → ServiceNow risk record sync", "HOCS score → control effectiveness mapping", "Action plans → ServiceNow task creation", "Automated evidence attachment for audits"],
      docs: "https://docs.servicenow.com/",
    },
    {
      name: "OneTrust AI Governance",
      logo: "OT",
      color: "bg-blue-100 text-blue-800",
      status: "available",
      desc: "Pre-built connector for OneTrust AI governance module. Literacy scores and risk patterns feed directly into OneTrust's AI inventory and risk assessment workflows.",
      features: ["AI inventory enrichment with literacy scores", "Risk assessment data push", "Compliance evidence export", "Automated policy gap flagging"],
      docs: "https://www.onetrust.com/",
    },
    {
      name: "Microsoft Purview",
      logo: "MP",
      color: "bg-purple-100 text-purple-800",
      status: "coming_soon",
      desc: "Integration with Microsoft Purview Compliance Manager. Map HOCS assessment results to Purview improvement actions and compliance scores.",
      features: ["Compliance score contribution", "Evidence upload to Purview", "Regulatory mapping (EU AI Act, ISO 42001)", "Automated assessment scheduling"],
      docs: null,
    },
    {
      name: "Archer GRC",
      logo: "AR",
      color: "bg-orange-100 text-orange-800",
      status: "coming_soon",
      desc: "Connector for RSA Archer GRC platform. HOCS risk patterns and scores integrate with Archer's risk register and control library.",
      features: ["Risk register population", "Control effectiveness scoring", "Audit evidence package", "Workflow automation"],
      docs: null,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {connectors.map((c) => (
        <Card key={c.name} className={c.status === "coming_soon" ? "opacity-70" : ""}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center text-sm font-bold ${c.color}`}>{c.logo}</div>
                <div>
                  <CardTitle className="text-sm font-semibold">{c.name}</CardTitle>
                  <Badge variant="outline" className={`text-xs mt-0.5 ${c.status === "available" ? "border-green-300 text-green-700" : "border-muted-foreground text-muted-foreground"}`}>
                    {c.status === "available" ? "Available" : "Coming Soon"}
                  </Badge>
                </div>
              </div>
              {c.status === "available" && (
                <Button size="sm" variant="outline" className="shrink-0 gap-1.5 text-xs border-teal-300 text-teal-700 hover:bg-teal-50">
                  <Zap className="h-3 w-3" /> Connect
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">{c.desc}</p>
            <ul className="space-y-1">
              {c.features.map((f) => (
                <li key={f} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3 text-teal-600 mt-0.5 shrink-0" /> {f}
                </li>
              ))}
            </ul>
            {c.docs && (
              <a href={c.docs} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">
                <ExternalLink className="h-3 w-3" /> Documentation
              </a>
            )}
            {c.status === "coming_soon" && (
              <p className="text-xs text-muted-foreground italic">Contact <a href="mailto:info@theraicenter.org" className="underline">info@theraicenter.org</a> to join the early access programme.</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ─── Webhooks Manager ──────────────────────────────────────────────────────────
function WebhooksManager({ orgId }: { orgId: number }) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);

  const { data: hooks = [], refetch } = trpc.webhooks.list.useQuery({ orgId }, { enabled: !!orgId });

  const createMutation = trpc.webhooks.create.useMutation({
    onSuccess: () => { toast.success("Webhook created"); refetch(); setShowForm(false); resetForm(); },
    onError: (err: any) => toast.error(err.message),
  });
  const toggleMutation = trpc.webhooks.toggle.useMutation({ onSuccess: () => refetch() });
  const deleteMutation = trpc.webhooks.delete.useMutation({
    onSuccess: () => { toast.success("Webhook deleted"); refetch(); },
  });

  function resetForm() { setName(""); setUrl(""); setSecret(""); setSelectedEvents([]); }

  function toggleEvent(id: string) {
    setSelectedEvents((prev) => prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Receive real-time HTTP POST notifications for key platform events. Payloads are signed with HMAC-SHA256.</p>
        <Button size="sm" onClick={() => setShowForm((v) => !v)} className="gap-2 bg-teal-700 hover:bg-teal-800 text-white">
          <Plus className="h-4 w-4" /> Add Webhook
        </Button>
      </div>

      {showForm && (
        <Card className="border-teal-200 bg-teal-50/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">New Webhook Endpoint</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. ServiceNow GRC" className="h-8 text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Endpoint URL</Label>
                <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://your-system.com/webhook" className="h-8 text-sm" />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <Label className="text-xs">Signing Secret (optional)</Label>
                <Input value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="Leave blank to auto-generate" className="h-8 text-sm font-mono" />
                <p className="text-xs text-muted-foreground">Used to verify webhook payloads via <code>X-HOCS-Signature</code> header (HMAC-SHA256).</p>
              </div>
            </div>

            <div>
              <Label className="text-xs mb-2 block">Events to Subscribe</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {WEBHOOK_EVENTS.map((ev) => {
                  const isSelected = selectedEvents.includes(ev.id);
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => toggleEvent(ev.id)}
                      className={`flex items-start gap-2 p-2 rounded-lg border text-left text-xs transition-all ${
                        isSelected ? "border-teal-400 bg-teal-50" : "border-border hover:bg-muted"
                      }`}
                    >
                      <div className={`h-3.5 w-3.5 rounded border mt-0.5 shrink-0 flex items-center justify-center ${isSelected ? "bg-teal-600 border-teal-600" : "border-muted-foreground"}`}>
                        {isSelected && <Check className="h-2.5 w-2.5 text-white" />}
                      </div>
                      <div>
                        <p className="font-medium font-mono">{ev.id}</p>
                        <p className="text-muted-foreground">{ev.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>Cancel</Button>
              <Button
                size="sm"
                onClick={() => createMutation.mutate({ orgId, name: name || "Webhook", url, secret: secret || undefined, events: selectedEvents })}
                disabled={createMutation.isPending || !url || selectedEvents.length === 0}
                className="bg-teal-700 hover:bg-teal-800 text-white"
              >
                {createMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Create Webhook"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {hooks.length === 0 && !showForm ? (
        <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-xl">
          <Webhook className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm font-medium">No webhooks configured</p>
          <p className="text-xs mt-1">Add a webhook to receive real-time event notifications in your GRC platform.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {hooks.map((h: any) => (
            <div key={h.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border bg-background">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`p-1.5 rounded-md ${h.isActive ? "bg-teal-100" : "bg-muted"}`}>
                  <Globe className={`h-4 w-4 ${h.isActive ? "text-teal-700" : "text-muted-foreground"}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{h.name}</p>
                  <p className="text-xs text-muted-foreground font-mono truncate">{h.url}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(h.events as string[]).slice(0, 3).map((e: string) => (
                      <Badge key={e} variant="secondary" className="text-xs font-mono">{e}</Badge>
                    ))}
                    {(h.events as string[]).length > 3 && (
                      <Badge variant="secondary" className="text-xs">+{(h.events as string[]).length - 3} more</Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {h.failureCount > 0 && (
                  <Badge variant="destructive" className="text-xs gap-1">
                    <AlertTriangle className="h-3 w-3" /> {h.failureCount} failures
                  </Badge>
                )}
                <Badge variant={h.isActive ? "default" : "secondary"} className={`text-xs ${h.isActive ? "bg-teal-100 text-teal-800 border-teal-300" : ""}`}>
                  {h.isActive ? "Active" : "Paused"}
                </Badge>
                <Button size="sm" variant="ghost" onClick={() => toggleMutation.mutate({ orgId, id: h.id, isActive: !h.isActive })} className="h-7 px-2 text-xs">
                  {h.isActive ? "Pause" : "Resume"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate({ orgId, id: h.id })} className="h-7 px-2 text-destructive hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── API Key Manager ──────────────────────────────────────────────────────────
function ApiKeyManager({ orgId }: { orgId: number }) {
  const [showForm, setShowForm] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [scopes, setScopes] = useState<string[]>(["read"]);
  const [expiresInDays, setExpiresInDays] = useState<string>("365");
  const [newKeyValue, setNewKeyValue] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);

  const { data: keys = [], refetch } = trpc.apiKeys.list.useQuery({ orgId }, { enabled: !!orgId });

  const createMutation = trpc.apiKeys.create.useMutation({
    onSuccess: (data) => {
      setNewKeyValue(data.rawKey);
      refetch();
      setShowForm(false);
      setKeyName("");
      setScopes(["read"]);
      setExpiresInDays("365");
    },
    onError: (err: any) => toast.error(err.message),
  });
  const revokeMutation = trpc.apiKeys.revoke.useMutation({
    onSuccess: () => { toast.success("API key revoked"); refetch(); },
    onError: (err: any) => toast.error(err.message),
  });

  function toggleScope(s: string) {
    setScopes((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  }

  const SCOPE_OPTIONS = [
    { id: "read", label: "Read", desc: "Read assessments, results, action plans" },
    { id: "write", label: "Write", desc: "Create assessments, update action plans" },
    { id: "admin", label: "Admin", desc: "Full access including member management" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Generate API keys to authenticate external GRC platforms against the HOCS REST API. Keys are hashed at rest and shown only once.</p>
        <Button size="sm" onClick={() => setShowForm((v) => !v)} className="gap-2 bg-teal-700 hover:bg-teal-800 text-white">
          <Plus className="h-4 w-4" /> Generate Key
        </Button>
      </div>

      {/* New key reveal dialog */}
      <Dialog open={!!newKeyValue} onOpenChange={() => { setNewKeyValue(null); setShowKey(false); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Key className="h-4 w-4 text-teal-600" /> API Key Generated</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Copy this key now — it will not be shown again.</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-xs bg-muted border rounded px-3 py-2 font-mono break-all">
                {showKey ? newKeyValue : `hocs_${"•".repeat(40)}`}
              </code>
              <Button size="sm" variant="ghost" className="h-8 px-2 shrink-0" onClick={() => setShowKey((v) => !v)}>
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button size="sm" variant="ghost" className="h-8 px-2 shrink-0" onClick={() => {
                if (newKeyValue) { navigator.clipboard.writeText(newKeyValue); toast.success("Copied to clipboard"); }
              }}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Use this key in the <code className="bg-muted border rounded px-1">Authorization: Bearer &lt;key&gt;</code> header.</p>
          </div>
        </DialogContent>
      </Dialog>

      {showForm && (
        <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/30 space-y-4">
          <p className="text-sm font-semibold">New API Key</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Key Name</Label>
              <input
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                placeholder="e.g. ServiceNow Production"
                className="w-full h-8 text-sm border rounded px-3 bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Expires In (days)</Label>
              <input
                type="number" min={1} max={365}
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(e.target.value)}
                className="w-full h-8 text-sm border rounded px-3 bg-background"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Scopes</Label>
            <div className="flex gap-2">
              {SCOPE_OPTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleScope(s.id)}
                  className={`flex-1 p-2 rounded-lg border text-xs text-left transition-all ${
                    scopes.includes(s.id) ? "border-teal-400 bg-teal-50" : "border-border hover:bg-muted"
                  }`}
                >
                  <p className="font-semibold">{s.label}</p>
                  <p className="text-muted-foreground mt-0.5">{s.desc}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button
              size="sm"
              onClick={() => createMutation.mutate({ orgId, name: keyName || "API Key", scopes: scopes as any, expiresInDays: parseInt(expiresInDays) || 365 })}
              disabled={createMutation.isPending || scopes.length === 0}
              className="bg-teal-700 hover:bg-teal-800 text-white"
            >
              {createMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Generate"}
            </Button>
          </div>
        </div>
      )}

      {keys.length === 0 && !showForm ? (
        <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-xl">
          <Key className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm font-medium">No API keys</p>
          <p className="text-xs mt-1">Generate a key to allow external GRC platforms to authenticate against the HOCS API.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {keys.map((k: any) => (
            <div key={k.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border bg-background">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`p-1.5 rounded-md ${k.revokedAt ? "bg-red-100" : "bg-teal-100"}`}>
                  <Key className={`h-4 w-4 ${k.revokedAt ? "text-red-600" : "text-teal-700"}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{k.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">{k.keyPrefix}••••••••••••••••••••••••••••••••••••••••</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(k.scopes as string[]).map((s: string) => (
                      <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                    ))}
                    {k.expiresAt && (
                      <Badge variant="outline" className="text-xs">
                        Expires {new Date(k.expiresAt).toLocaleDateString()}
                      </Badge>
                    )}
                    {k.lastUsedAt && (
                      <Badge variant="outline" className="text-xs text-muted-foreground">
                        Last used {new Date(k.lastUsedAt).toLocaleDateString()}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {k.revokedAt ? (
                  <Badge variant="destructive" className="text-xs">Revoked</Badge>
                ) : (
                  <>
                    <Badge variant="default" className="text-xs bg-teal-100 text-teal-800 border-teal-300">Active</Badge>
                    <Button
                      size="sm" variant="ghost"
                      onClick={() => { if (confirm(`Revoke key "${k.name}"? This cannot be undone.`)) revokeMutation.mutate({ orgId, id: k.id }); }}
                      className="h-7 px-2 text-destructive hover:text-destructive text-xs"
                    >
                      Revoke
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function GRCIntegration() {
  const { orgId } = useParams<{ orgId: string }>();
  const orgIdNum = parseInt(orgId ?? "0");
  const { data: org } = trpc.org.get.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });

  const isTierAllowed = org?.subscriptionTier === "enterprise" || org?.subscriptionTier === "enterprise_plus";

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">GRC Integration Layer</h1>
            <p className="text-muted-foreground text-sm mt-1">REST API, pre-built connectors for ServiceNow and OneTrust, and configurable webhooks for custom automation.</p>
          </div>
          <Badge variant="outline" className="border-purple-300 text-purple-700 shrink-0">Enterprise</Badge>
        </div>

        {!isTierAllowed ? (
          <Card className="border-purple-200 bg-purple-50/40">
            <CardContent className="pt-6 pb-6 text-center space-y-3">
              <Shield className="h-8 w-8 mx-auto text-purple-500" />
              <p className="font-semibold text-foreground">Enterprise Feature</p>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                GRC Integration is available on Enterprise and Enterprise+ plans. Upgrade to access the REST API, ServiceNow and OneTrust connectors, and webhook automation.
              </p>
              <Button variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50">
                Contact info@theraicenter.org to upgrade
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="api">
            <TabsList className="mb-4">
              <TabsTrigger value="api" className="gap-2"><Code2 className="h-3.5 w-3.5" /> REST API</TabsTrigger>
              <TabsTrigger value="keys" className="gap-2"><Key className="h-3.5 w-3.5" /> API Keys</TabsTrigger>
              <TabsTrigger value="connectors" className="gap-2"><Zap className="h-3.5 w-3.5" /> Connectors</TabsTrigger>
              <TabsTrigger value="webhooks" className="gap-2"><Webhook className="h-3.5 w-3.5" /> Webhooks</TabsTrigger>
            </TabsList>

            <TabsContent value="api">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-teal-600" /> REST API Reference
                  </CardTitle>
                  <CardDescription>Comprehensive API enabling bi-directional data exchange with existing GRC platforms.</CardDescription>
                </CardHeader>
                <CardContent><RestApiDocs orgId={orgIdNum} /></CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="keys">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Key className="h-4 w-4 text-teal-600" /> API Key Management
                  </CardTitle>
                  <CardDescription>Generate and manage API keys for authenticating external GRC platforms. Keys are SHA-256 hashed at rest and shown only once on creation.</CardDescription>
                </CardHeader>
                <CardContent><ApiKeyManager orgId={orgIdNum} /></CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="connectors">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Zap className="h-4 w-4 text-teal-600" /> Pre-built Connectors
                  </CardTitle>
                  <CardDescription>Native integrations with leading GRC platforms. HOCS data flows directly into your existing governance workflows.</CardDescription>
                </CardHeader>
                <CardContent><PrebuiltConnectors /></CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="webhooks">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Webhook className="h-4 w-4 text-teal-600" /> Webhook Configuration
                  </CardTitle>
                  <CardDescription>Configure HTTP callbacks for key platform events to trigger custom automation in your GRC stack.</CardDescription>
                </CardHeader>
                <CardContent><WebhooksManager orgId={orgIdNum} /></CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
}
