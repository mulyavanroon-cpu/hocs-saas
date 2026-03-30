/**
 * TranslationHandoff — Admin-only page
 *
 * Shows translation completion status per locale and allows the platform
 * owner to download a CSV handoff spreadsheet for professional translators.
 *
 * Access: platform admin only (ctx.user.role === "admin")
 */
import { useState } from "react";
import { useParams } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { Download, Globe, RefreshCw, AlertCircle, CheckCircle2, Languages } from "lucide-react";
import { toast } from "sonner";

const LOCALE_FLAGS: Record<string, string> = {
  de: "🇩🇪",
  es: "🇪🇸",
  fr: "🇫🇷",
  it: "🇮🇹",
  nl: "🇳🇱",
};

export default function TranslationHandoff() {
  const { orgId } = useParams<{ orgId: string }>();
  const numOrgId = parseInt(orgId ?? "0");
  const [exporting, setExporting] = useState(false);

  const summaryQ = trpc.translationHandoff.getSummary.useQuery(undefined, {
    retry: false,
  });

  const exportMutation = trpc.translationHandoff.exportCsv.useMutation({
    onSuccess: (data) => {
      // Trigger browser download
      const blob = new Blob([data.csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = data.filename;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded ${data.rowCount} strings for translation.`);
      setExporting(false);
    },
    onError: (err) => {
      toast.error(err.message ?? "Export failed.");
      setExporting(false);
    },
  });

  function handleExport() {
    setExporting(true);
    exportMutation.mutate();
  }

  const summary = summaryQ.data;
  const isLoading = summaryQ.isLoading;
  const isError = summaryQ.isError;

  return (
    <DashboardLayout orgId={numOrgId}>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
              <Languages className="h-6 w-6 text-teal-600" />
              Translation Handoff
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Track translation completeness across all supported locales and export a handoff
              spreadsheet for professional translators.
            </p>
          </div>
          <Button
            onClick={handleExport}
            disabled={exporting || isLoading || isError}
            className="gap-1.5 shrink-0"
            style={{ background: "#1A7A6D", color: "white" }}
          >
            {exporting ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Exporting…
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </>
            )}
          </Button>
        </div>

        {/* Error state */}
        {isError && (
          <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
            <CardContent className="flex items-center gap-3 pt-5">
              <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-800 dark:text-red-300">Access denied</p>
                <p className="text-sm text-red-700 dark:text-red-400 mt-0.5">
                  This page is only accessible to platform administrators.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Loading skeleton */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Card key={i}>
                <CardContent className="pt-5 pb-5">
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded animate-pulse w-1/4" />
                    <div className="h-2.5 bg-muted rounded animate-pulse w-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Summary stats */}
        {summary && (
          <>
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-4 pb-4 text-center">
                  <p className="text-2xl font-bold text-foreground">{summary.totalKeys}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Total string keys</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-4 text-center">
                  <p className="text-2xl font-bold text-amber-600">{summary.totalPending}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Strings pending</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-4 text-center">
                  <p className="text-2xl font-bold text-teal-600">{summary.byLocale.length}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Locales supported</p>
                </CardContent>
              </Card>
            </div>

            {/* Per-locale progress */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Globe className="h-4 w-4 text-teal-600" />
                  Translation Progress by Locale
                </CardTitle>
                <CardDescription>
                  Strings marked <code className="text-xs bg-muted px-1 py-0.5 rounded">[NEEDS TRANSLATION]</code> or
                  missing entirely are counted as pending.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {summary.byLocale.map((loc) => (
                  <div key={loc.locale} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{LOCALE_FLAGS[loc.locale] ?? "🌐"}</span>
                        <span className="text-sm font-medium">{loc.name}</span>
                        <span className="text-xs text-muted-foreground">({loc.locale})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {loc.needsTranslation === 0 ? (
                          <Badge variant="outline" className="text-xs gap-1 text-emerald-700 border-emerald-200 bg-emerald-50">
                            <CheckCircle2 className="h-3 w-3" />
                            Complete
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs text-amber-700 border-amber-200 bg-amber-50">
                            {loc.needsTranslation} pending
                          </Badge>
                        )}
                        <span className="text-xs font-semibold text-muted-foreground w-10 text-right">
                          {loc.completionPct}%
                        </span>
                      </div>
                    </div>
                    <Progress
                      value={loc.completionPct}
                      className="h-2"
                    />
                    <p className="text-xs text-muted-foreground">
                      {loc.translated} of {summary.totalKeys} strings translated
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card className="border-teal-200 bg-teal-50/40 dark:bg-teal-950/20 dark:border-teal-800">
              <CardContent className="pt-5 pb-5 space-y-3">
                <p className="text-sm font-semibold text-teal-800 dark:text-teal-300">
                  How to use the CSV export
                </p>
                <ol className="text-sm text-teal-700 dark:text-teal-400 space-y-1.5 list-decimal list-inside">
                  <li>Click <strong>Export CSV</strong> to download the handoff spreadsheet.</li>
                  <li>
                    The spreadsheet contains columns: <em>Key</em>, <em>Locale</em>, <em>Language</em>,{" "}
                    <em>English Source</em>, <em>Current Value</em>, and a blank <em>Translator Input</em> column.
                  </li>
                  <li>Send the CSV to your professional translator with the <em>Translator Input</em> column to fill in.</li>
                  <li>
                    Once translations are returned, update the corresponding locale JSON files in{" "}
                    <code className="text-xs bg-teal-100 dark:bg-teal-900 px-1 py-0.5 rounded">
                      client/src/i18n/locales/
                    </code>
                    , replacing <code className="text-xs bg-teal-100 dark:bg-teal-900 px-1 py-0.5 rounded">[NEEDS TRANSLATION]</code>{" "}
                    placeholders with the validated translations.
                  </li>
                </ol>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
