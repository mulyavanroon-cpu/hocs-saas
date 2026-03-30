import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { CalendarClock, Plus, X, Loader2, CheckCircle2, Eye } from "lucide-react";
import { toast } from "sonner";

interface PulseScheduleModalProps {
  orgId: number;
}

const CADENCE_LABELS: Record<string, string> = {
  monthly: "Monthly (every 30 days)",
  quarterly: "Quarterly (every 91 days)",
  biannual: "Bi-annual (every 6 months)",
};

export default function PulseScheduleModal({ orgId }: PulseScheduleModalProps) {
  const [open, setOpen] = useState(false);
  const [cadence, setCadence] = useState<"monthly" | "quarterly" | "biannual">("quarterly");
  const [enabled, setEnabled] = useState(true);
  const [reminderDays, setReminderDays] = useState(7);
  const [emailInput, setEmailInput] = useState("");
  const [emails, setEmails] = useState<string[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);

  const scheduleQuery = trpc.pulse.getSchedule.useQuery(
    { orgId },
    { enabled: !!orgId && open }
  );
  const existing = scheduleQuery.data;

  const previewQuery = trpc.pulse.previewReminderEmail.useQuery(
    { orgId, cadence, daysUntilDue: reminderDays },
    { enabled: !!orgId && previewOpen }
  );

  // Populate form from existing schedule when modal opens
  useEffect(() => {
    if (existing) {
      setCadence(existing.cadence as "monthly" | "quarterly" | "biannual");
      setEnabled(existing.enabled === 1);
      setReminderDays(existing.reminderDaysBefore);
      const recipients = Array.isArray(existing.recipientEmails)
        ? existing.recipientEmails
        : (typeof existing.recipientEmails === "string"
            ? JSON.parse(existing.recipientEmails)
            : []);
      setEmails(recipients);
    }
  }, [existing]);

  const saveMutation = trpc.pulse.saveSchedule.useMutation({
    onSuccess: (data) => {
      toast.success(
        `Pulse schedule saved. Next reminder: ${data.nextRunAt
          ? new Date(data.nextRunAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
          : "TBD"}`
      );
      setOpen(false);
      scheduleQuery.refetch();
    },
    onError: (err: any) => toast.error(err.message ?? "Failed to save schedule"),
  });

  const addEmail = () => {
    const trimmed = emailInput.trim().toLowerCase();
    if (!trimmed) return;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (emails.includes(trimmed)) {
      toast.error("Email already added");
      return;
    }
    setEmails((prev) => [...prev, trimmed]);
    setEmailInput("");
  };

  const removeEmail = (email: string) => {
    setEmails((prev) => prev.filter((e) => e !== email));
  };

  const handleSave = () => {
    if (emails.length === 0) {
      toast.error("Please add at least one recipient email");
      return;
    }
    saveMutation.mutate({ orgId, cadence, recipientEmails: emails, reminderDaysBefore: reminderDays, enabled });
  };

  return (
    <>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <CalendarClock className="w-4 h-4" />
          Schedule Pulses
          {existing?.enabled === 1 && (
            <Badge variant="secondary" className="ml-1 text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              Active
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarClock className="w-5 h-5 text-primary" />
            Schedule Pulse Surveys
          </DialogTitle>
        </DialogHeader>

        {scheduleQuery.isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-5 pt-2">
            {/* Enable toggle */}
            <div className="flex items-center justify-between rounded-lg border border-border p-3 bg-muted/30">
              <div>
                <p className="text-sm font-medium text-foreground">Enable automatic scheduling</p>
                <p className="text-xs text-muted-foreground mt-0.5">Send reminder emails on the configured cadence</p>
              </div>
              <Switch checked={enabled} onCheckedChange={setEnabled} />
            </div>

            {/* Cadence */}
            <div className="space-y-2">
              <Label htmlFor="cadence">Survey cadence</Label>
              <Select value={cadence} onValueChange={(v) => setCadence(v as any)}>
                <SelectTrigger id="cadence">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CADENCE_LABELS).map(([val, label]) => (
                    <SelectItem key={val} value={val}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Reminder days */}
            <div className="space-y-2">
              <Label htmlFor="reminderDays">Remind recipients (days before due date)</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="reminderDays"
                  type="number"
                  min={1}
                  max={30}
                  value={reminderDays}
                  onChange={(e) => setReminderDays(parseInt(e.target.value) || 7)}
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">days in advance</span>
              </div>
            </div>

            {/* Recipient emails */}
            <div className="space-y-2">
              <Label>Reminder recipients</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="name@company.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addEmail(); } }}
                />
                <Button type="button" variant="outline" size="icon" onClick={addEmail}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {emails.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {emails.map((email) => (
                    <Badge key={email} variant="secondary" className="gap-1 pr-1">
                      {email}
                      <button
                        onClick={() => removeEmail(email)}
                        className="ml-0.5 rounded-full hover:bg-muted p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Recipients will receive a reminder email {reminderDays} day{reminderDays !== 1 ? "s" : ""} before each pulse survey is due.
              </p>
            </div>

            {/* Next run info */}
            {existing?.nextRunAt && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/40 rounded-md px-3 py-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                Next scheduled reminder:{" "}
                <strong className="text-foreground">
                  {new Date(existing.nextRunAt).toLocaleDateString("en-GB", {
                    day: "numeric", month: "long", year: "numeric"
                  })}
                </strong>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-between items-center pt-1">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-slate-600"
                onClick={() => setPreviewOpen(true)}
                type="button"
              >
                <Eye className="w-3.5 h-3.5" />
                Preview email
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={handleSave} disabled={saveMutation.isPending}>
                  {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save Schedule
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>

    {/* Email preview dialog */}
    <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            Reminder email preview
          </DialogTitle>
        </DialogHeader>
        <p className="text-xs text-muted-foreground -mt-2">
          This is how the reminder email will look to recipients — {cadence} cadence, {reminderDays} day{reminderDays !== 1 ? "s" : ""} before due date.
        </p>
        <div className="flex-1 overflow-auto border rounded-lg bg-slate-50 min-h-[400px]">
          {previewQuery.isLoading ? (
            <div className="flex items-center justify-center h-full py-16">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : previewQuery.data?.html ? (
            <iframe
              srcDoc={previewQuery.data.html}
              className="w-full h-full min-h-[400px] border-0 rounded-lg"
              title="Email preview"
              sandbox="allow-same-origin"
            />
          ) : (
            <div className="flex items-center justify-center h-full py-16 text-muted-foreground text-sm">
              Unable to load preview.
            </div>
          )}
        </div>
        <div className="flex justify-end pt-2">
          <Button variant="outline" onClick={() => setPreviewOpen(false)}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
    </>  
  );
}
