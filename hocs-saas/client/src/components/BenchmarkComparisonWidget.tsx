/**
 * BenchmarkComparisonWidget
 *
 * Displays how the organisation's dimension and overall scores compare to
 * industry peer percentiles (p25 / p50 / p75 / p90) from the benchmark_data table.
 *
 * Visual design:
 *  - A horizontal "percentile track" per dimension showing the p25–p75 interquartile
 *    range as a shaded band, the p50 median as a tick, and the organisation's score
 *    as a coloured dot with a tooltip.
 *  - An overall score card at the top with a percentile rank badge.
 *  - Industry / size-band selector so users can compare against different peer groups.
 */

import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { BarChart3, TrendingUp, TrendingDown, Minus, Info } from "lucide-react";
import { DIMENSION_META } from "@shared/hocsInstrument";

// ─── Types ────────────────────────────────────────────────────────────────────

interface DimensionScore {
  dimension: string;
  compositeScore: number;
  classification: string;
}

interface BenchmarkRow {
  dimension: string;
  mean: number;
  median: number;
  p25: number | null;
  p50: number | null;
  p75: number | null;
  p90: number | null;
  sampleSize: number;
}

interface Props {
  dimensionScores: DimensionScore[];
  overallScore: number;
  maturityLevel: string;
  orgIndustry?: string | null;
  orgSizeBand?: string | null;
  orgId?: number | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const SIZE_BAND_LABELS: Record<string, string> = {
  small: "Small (<100 employees)",
  medium: "Medium (100–999)",
  large: "Large (1,000+)",
  all: "All Sizes",
};

function percentileRank(score: number, bm: BenchmarkRow): number {
  // Approximate percentile rank from the p25/p50/p75/p90 anchors
  const p25 = bm.p25 ?? bm.mean - bm.median * 0.5;
  const p50 = bm.p50 ?? bm.median;
  const p75 = bm.p75 ?? bm.mean + bm.median * 0.5;
  const p90 = bm.p90 ?? bm.mean + bm.median;

  if (score <= p25) return Math.round((score / p25) * 25);
  if (score <= p50) return Math.round(25 + ((score - p25) / (p50 - p25)) * 25);
  if (score <= p75) return Math.round(50 + ((score - p50) / (p75 - p50)) * 25);
  if (score <= p90) return Math.round(75 + ((score - p75) / (p90 - p75)) * 15);
  return Math.min(99, Math.round(90 + ((score - p90) / (p90 * 0.2)) * 9));
}

function percentileLabel(pct: number): { label: string; colour: string } {
  if (pct >= 75) return { label: "Top Quartile", colour: "#16A34A" };
  if (pct >= 50) return { label: "Above Median", colour: "#1A7A6D" };
  if (pct >= 25) return { label: "Below Median", colour: "#D97706" };
  return { label: "Bottom Quartile", colour: "#DC2626" };
}

function TrendIcon({ pct }: { pct: number }) {
  if (pct >= 50) return <TrendingUp className="w-3.5 h-3.5" />;
  if (pct >= 25) return <Minus className="w-3.5 h-3.5" />;
  return <TrendingDown className="w-3.5 h-3.5" />;
}

// ─── Percentile Track ─────────────────────────────────────────────────────────

function PercentileTrack({
  score,
  bm,
  color,
  label,
}: {
  score: number;
  bm: BenchmarkRow;
  color: string;
  label: string;
}) {
  const max = 50;
  const p25 = bm.p25 ?? 0;
  const p50 = bm.p50 ?? bm.median;
  const p75 = bm.p75 ?? max;
  const p90 = bm.p90 ?? max;
  const pct = percentileRank(score, bm);
  const { label: pLabel, colour: pColour } = percentileLabel(pct);

  // Convert score to % of track width
  const toX = (v: number) => `${Math.min(100, (v / max) * 100)}%`;

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-foreground">{label}</span>
          <div className="flex items-center gap-1.5">
            <span className="font-bold tabular-nums" style={{ color }}>{score} / 50</span>
            <span
              className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
              style={{ background: pColour + "18", color: pColour }}
            >
              {pLabel}
            </span>
          </div>
        </div>

        {/* Track */}
        <div className="relative h-5">
          {/* Background track */}
          <div className="absolute inset-y-[7px] left-0 right-0 h-[6px] rounded-full bg-muted" />

          {/* IQR band (p25–p75) */}
          <div
            className="absolute inset-y-[7px] h-[6px] rounded-sm opacity-25"
            style={{
              left: toX(p25),
              width: `${((p75 - p25) / max) * 100}%`,
              background: "#6B7280",
            }}
          />

          {/* p90 tick */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className="absolute top-[5px] w-[2px] h-[10px] rounded-full bg-muted-foreground/40 cursor-help"
                style={{ left: toX(p90) }}
              />
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">90th percentile: {p90.toFixed(1)}</TooltipContent>
          </Tooltip>

          {/* Median tick */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className="absolute top-[4px] w-[2px] h-[12px] rounded-full cursor-help"
                style={{ left: toX(p50), background: "#6B7280" }}
              />
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">Peer median: {p50.toFixed(1)}</TooltipContent>
          </Tooltip>

          {/* Organisation score dot */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className="absolute top-[3px] w-[14px] h-[14px] rounded-full border-2 border-white shadow-md cursor-help -translate-x-1/2 transition-all"
                style={{ left: toX(score), background: color }}
              />
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              Your score: {score} / 50 — {pct}th percentile
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Scale labels */}
        <div className="flex justify-between text-[9px] text-muted-foreground px-0.5">
          <span>10</span>
          <span className="opacity-60">p25={p25.toFixed(0)}</span>
          <span className="opacity-80">p50={p50.toFixed(0)}</span>
          <span className="opacity-60">p75={p75.toFixed(0)}</span>
          <span>50</span>
        </div>
      </div>
    </TooltipProvider>
  );
}

// ─── Main Widget ──────────────────────────────────────────────────────────────

export default function BenchmarkComparisonWidget({
  dimensionScores,
  overallScore,
  maturityLevel,
  orgIndustry,
  orgSizeBand,
  orgId,
}: Props) {
  const [selectedIndustry, setSelectedIndustry] = useState<string>(orgIndustry ?? "All Industries");
  const [selectedSizeBand, setSelectedSizeBand] = useState<string>(orgSizeBand ?? "all");

  // Fetch available benchmark options for the selector
  const optionsQuery = trpc.benchmark.getOptions.useQuery();

  // Fetch benchmark data for the selected industry/sizeBand
  // Privacy rule 5.3: orgId required for subscription gate check
  const benchmarkQuery = trpc.benchmark.getForIndustry.useQuery(
    { industry: selectedIndustry, sizeBand: selectedSizeBand, orgId: orgId ?? 0 },
    { enabled: !!selectedIndustry && !!selectedSizeBand && !!orgId }
  );

  const benchmarks = benchmarkQuery.data ?? [];

  // Build lookup: dimension → benchmark row
  const bmByDim = useMemo(() => {
    const map: Record<string, BenchmarkRow> = {};
    for (const row of benchmarks) {
      map[row.dimension] = row as BenchmarkRow;
    }
    return map;
  }, [benchmarks]);

  const overallBm = bmByDim["overall"];

  // Derive available industries and size bands from options
  const options = optionsQuery.data ?? [];
  const industries = useMemo(() => Array.from(new Set(options.map((o) => o.industry))).sort(), [options]);
  const sizeBands = useMemo(
    () => Array.from(new Set(options.filter((o) => o.industry === selectedIndustry).map((o) => o.sizeBand))),
    [options, selectedIndustry]
  );

  const overallPct = overallBm ? percentileRank(overallScore, overallBm as BenchmarkRow) : null;
  const overallPLabel = overallPct !== null ? percentileLabel(overallPct) : null;

  const sampleSize = overallBm?.sampleSize ?? 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-teal-600" />
              Industry Benchmark Comparison
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              How your scores compare to peer organisations
              {sampleSize > 0 && ` (n = ${sampleSize.toLocaleString()})`}
            </p>
          </div>

          {/* Selectors */}
          <div className="flex flex-wrap gap-2 shrink-0">
            <Select
              value={selectedIndustry}
              onValueChange={(v) => {
                setSelectedIndustry(v);
                // Reset size band when industry changes
                const firstBand = options.find((o) => o.industry === v)?.sizeBand ?? "all";
                setSelectedSizeBand(firstBand);
              }}
            >
              <SelectTrigger className="h-8 text-xs w-[180px]">
                <SelectValue placeholder="Select industry" />
              </SelectTrigger>
              <SelectContent>
                {industries.map((ind) => (
                  <SelectItem key={ind} value={ind} className="text-xs">{ind}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedSizeBand} onValueChange={setSelectedSizeBand}>
              <SelectTrigger className="h-8 text-xs w-[160px]">
                <SelectValue placeholder="Select size" />
              </SelectTrigger>
              <SelectContent>
                {sizeBands.map((sb) => (
                  <SelectItem key={sb} value={sb} className="text-xs">
                    {SIZE_BAND_LABELS[sb] ?? sb}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Loading / no data states */}
        {benchmarkQuery.isLoading && (
          <div className="flex items-center justify-center h-24">
            <div className="animate-spin w-5 h-5 border-2 border-teal-600 border-t-transparent rounded-full" />
          </div>
        )}

        {!benchmarkQuery.isLoading && benchmarks.length === 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
            <Info className="w-4 h-4 shrink-0" />
            No benchmark data available for this industry and size combination. Try selecting "All Industries".
          </div>
        )}

        {!benchmarkQuery.isLoading && benchmarks.length > 0 && (
          <>
            {/* Overall score summary */}
            {overallBm && overallPct !== null && overallPLabel && (
              <div
                className="rounded-xl p-4 flex items-center justify-between gap-4"
                style={{ background: overallPLabel.colour + "10", border: `1px solid ${overallPLabel.colour}30` }}
              >
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Overall Score vs Peers</p>
                  <p className="text-2xl font-bold tabular-nums" style={{ color: overallPLabel.colour }}>
                    {overallScore} <span className="text-sm font-normal text-muted-foreground">/ 250</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 capitalize">{maturityLevel}</p>
                </div>
                <div className="text-right">
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold"
                    style={{ background: overallPLabel.colour + "18", color: overallPLabel.colour }}
                  >
                    <TrendIcon pct={overallPct} />
                    {overallPLabel.label}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{overallPct}th percentile</p>
                  <p className="text-[10px] text-muted-foreground">
                    Peer median: {(overallBm.p50 ?? overallBm.median).toFixed(0)} / 250
                  </p>
                </div>
              </div>
            )}

            {/* Dimension tracks */}
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Dimension-Level Comparison
              </p>
              {dimensionScores.map((ds) => {
                const bm = bmByDim[ds.dimension];
                if (!bm) return null;
                const meta = DIMENSION_META[ds.dimension as keyof typeof DIMENSION_META];
                const color = meta?.color ?? "#6366f1";
                const label = meta?.label ?? ds.dimension;
                return (
                  <PercentileTrack
                    key={ds.dimension}
                    score={ds.compositeScore}
                    bm={bm}
                    color={color}
                    label={label}
                  />
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 pt-2 border-t border-border text-[10px] text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-teal-600" />
                Your score
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-[2px] bg-muted-foreground" />
                Peer median (p50)
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-8 h-3 rounded-sm bg-muted-foreground/20" />
                IQR band (p25–p75)
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-[2px] h-3 bg-muted-foreground/40" />
                90th percentile
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
