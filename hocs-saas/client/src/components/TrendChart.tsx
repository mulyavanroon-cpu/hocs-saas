import { useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from "lucide-react";

const BRAND = {
  navy: "#0F2B3C",
  teal: "#1A7A6D",
  coral: "#E8734A",
};

const DIMENSION_COLORS: Record<string, string> = {
  psychological_safety: "#1A7A6D",
  critical_engagement: "#2E86AB",
  conscious_ownership: "#E8734A",
  growth_orientation: "#7B5EA7",
  adaptive_flexibility: "#E8B84B",
};

const DIMENSION_LABELS: Record<string, string> = {
  psychological_safety: "Psych. Safety",
  critical_engagement: "Critical Engagement",
  conscious_ownership: "Conscious Ownership",
  growth_orientation: "Growth Orientation",
  adaptive_flexibility: "Adaptive Flexibility",
};

interface TrendPoint {
  date: string;
  overallScore: number;
  dimensionScores?: Record<string, number>;
  assessmentId?: number;
  isPulse?: boolean;
}

interface TrendChartProps {
  orgId: number;
  showDimensions?: boolean;
  height?: number;
}

function calcTrend(points: TrendPoint[]): "up" | "down" | "flat" {
  if (points.length < 2) return "flat";
  const first = points[0].overallScore;
  const last = points[points.length - 1].overallScore;
  const diff = last - first;
  if (diff > 5) return "up";
  if (diff < -5) return "down";
  return "flat";
}

function TrendIcon({ trend }: { trend: "up" | "down" | "flat" }) {
  if (trend === "up") return <TrendingUp className="w-4 h-4 text-emerald-600" />;
  if (trend === "down") return <TrendingDown className="w-4 h-4 text-red-500" />;
  return <Minus className="w-4 h-4 text-slate-400" />;
}

function MiniSparkline({ points, color, width = 80, height = 28 }: {
  points: number[];
  color: string;
  width?: number;
  height?: number;
}) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const stepX = width / (points.length - 1);
  const pathD = points
    .map((v, i) => {
      const x = i * stepX;
      const y = height - ((v - min) / range) * (height - 4) - 2;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <path d={pathD} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function TrendChart({ orgId, showDimensions = false, height = 220 }: TrendChartProps) {
  const trendQ = trpc.insights.getScoreTrend.useQuery({ orgId });
  const points: TrendPoint[] = (trendQ.data as TrendPoint[] | undefined) ?? [];

  const trend = useMemo(() => calcTrend(points), [points]);
  const latestScore = points.length > 0 ? points[points.length - 1].overallScore : null;
  const firstScore = points.length > 0 ? points[0].overallScore : null;
  const scoreDelta = latestScore !== null && firstScore !== null ? latestScore - firstScore : null;

  // Compute SVG path for overall score
  const svgWidth = 500;
  const svgHeight = height;
  const padLeft = 40;
  const padRight = 20;
  const padTop = 16;
  const padBottom = 32;
  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  const maxScore = 250;
  const minScore = 0;

  const toX = (i: number) =>
    padLeft + (points.length > 1 ? (i / (points.length - 1)) * chartW : chartW / 2);
  const toY = (score: number) =>
    padTop + chartH - ((score - minScore) / (maxScore - minScore)) * chartH;

  const overallPath =
    points.length >= 2
      ? points
          .map((p, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(p.overallScore).toFixed(1)}`)
          .join(" ")
      : "";

  const yGridLines = [0, 50, 100, 150, 200, 250];

  if (trendQ.isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="h-40 bg-muted rounded animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  if (points.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold" style={{ color: BRAND.navy }}>
            Score Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-20" style={{ color: BRAND.teal }} />
            <p className="text-sm text-muted-foreground">
              Trend data will appear after completing two or more assessments or pulse surveys.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2" style={{ color: BRAND.navy }}>
            <TrendIcon trend={trend} />
            Score Trend
          </CardTitle>
          {scoreDelta !== null && (
            <div className="flex items-center gap-1.5">
              <span
                className="text-sm font-bold tabular-nums"
                style={{ color: scoreDelta >= 0 ? "#059669" : "#DC2626" }}
              >
                {scoreDelta >= 0 ? "+" : ""}
                {scoreDelta.toFixed(0)}
              </span>
              <span className="text-xs text-muted-foreground">pts since first assessment</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Regression alert */}
        {trend === "down" && (
          <div
            className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg mb-3"
            style={{ background: "#FEF2F2", color: "#DC2626" }}
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            Regression detected — scores have declined since the first assessment. Review action plan progress.
          </div>
        )}

        {/* SVG chart */}
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full"
            style={{ minWidth: 280 }}
          >
            {/* Grid lines */}
            {yGridLines.map((y) => (
              <g key={y}>
                <line
                  x1={padLeft}
                  y1={toY(y)}
                  x2={svgWidth - padRight}
                  y2={toY(y)}
                  stroke="rgba(15,43,60,0.08)"
                  strokeWidth={1}
                  strokeDasharray={y === 0 ? "none" : "3,3"}
                />
                <text
                  x={padLeft - 6}
                  y={toY(y) + 4}
                  textAnchor="end"
                  fontSize={9}
                  fill="rgba(15,43,60,0.4)"
                >
                  {y}
                </text>
              </g>
            ))}

            {/* Dimension lines (optional) */}
            {showDimensions &&
              Object.keys(DIMENSION_COLORS).map((dim) => {
                const dimPoints = points.filter((p) => p.dimensionScores?.[dim] !== undefined);
                if (dimPoints.length < 2) return null;
                const dimPath = dimPoints
                  .map((p, i) => {
                    const idx = points.indexOf(p);
                    const scaledScore = ((p.dimensionScores![dim] ?? 0) / 50) * 250;
                    return `${i === 0 ? "M" : "L"} ${toX(idx).toFixed(1)} ${toY(scaledScore).toFixed(1)}`;
                  })
                  .join(" ");
                return (
                  <path
                    key={dim}
                    d={dimPath}
                    fill="none"
                    stroke={DIMENSION_COLORS[dim]}
                    strokeWidth={1.5}
                    strokeDasharray="4,3"
                    opacity={0.5}
                  />
                );
              })}

            {/* Overall score line */}
            {overallPath && (
              <path
                d={overallPath}
                fill="none"
                stroke={BRAND.teal}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Data points */}
            {points.map((p, i) => (
              <g key={i}>
                <circle
                  cx={toX(i)}
                  cy={toY(p.overallScore)}
                  r={4}
                  fill={p.isPulse ? BRAND.coral : BRAND.teal}
                  stroke="white"
                  strokeWidth={1.5}
                />
                {/* Date label */}
                <text
                  x={toX(i)}
                  y={svgHeight - 4}
                  textAnchor="middle"
                  fontSize={8}
                  fill="rgba(15,43,60,0.45)"
                >
                  {new Date(p.date).toLocaleDateString("en-GB", { month: "short", year: "2-digit" })}
                </text>
                {/* Score label */}
                <text
                  x={toX(i)}
                  y={toY(p.overallScore) - 8}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight="600"
                  fill={BRAND.navy}
                >
                  {p.overallScore.toFixed(0)}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 mt-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="inline-block w-5 h-0.5 rounded" style={{ background: BRAND.teal }} />
            Overall score
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ background: BRAND.coral }}
            />
            Pulse survey
          </div>
          {showDimensions && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className="inline-block w-5"
                style={{
                  borderTop: `1.5px dashed ${BRAND.teal}`,
                  opacity: 0.5,
                }}
              />
              Dimension (scaled)
            </div>
          )}
        </div>

        {/* Dimension sparklines */}
        {showDimensions && points.length >= 2 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
            {Object.entries(DIMENSION_LABELS).map(([dim, label]) => {
              const dimPoints = points
                .map((p) => p.dimensionScores?.[dim])
                .filter((v): v is number => v !== undefined);
              if (dimPoints.length < 2) return null;
              const latest = dimPoints[dimPoints.length - 1];
              const delta = latest - dimPoints[0];
              return (
                <div
                  key={dim}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border"
                  style={{ borderColor: "rgba(15,43,60,0.1)" }}
                >
                  <div>
                    <p className="text-xs font-medium" style={{ color: BRAND.navy }}>
                      {label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {latest.toFixed(1)}/50
                      <span
                        className="ml-1 font-semibold"
                        style={{ color: delta >= 0 ? "#059669" : "#DC2626" }}
                      >
                        {delta >= 0 ? "+" : ""}
                        {delta.toFixed(1)}
                      </span>
                    </p>
                  </div>
                  <MiniSparkline
                    points={dimPoints}
                    color={DIMENSION_COLORS[dim] ?? BRAND.teal}
                  />
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
