import { DIMENSION_META, DIMENSION_CATEGORY_META, DIMENSIONS_BY_CATEGORY } from "@shared/hocsInstrument";

interface RadarTaxonomyLegendProps {
  /** Show a compact single-row version for tight spaces */
  compact?: boolean;
  /** Optional class name for the outer wrapper */
  className?: string;
}

/**
 * Displays the two-tier HOCS dimension taxonomy as a legend for radar charts.
 * Groups the five dimensions under their correct categories:
 *   - Structural Mediators (teal): Psychological Safety, Critical Engagement, Conscious Ownership
 *   - Developmental Enablers (coral): Growth Orientation, Adaptive Flexibility
 */
export function RadarTaxonomyLegend({ compact = false, className = "" }: RadarTaxonomyLegendProps) {
  const categories = ["structural_mediator", "developmental_enabler"] as const;

  if (compact) {
    return (
      <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-xs ${className}`}>
        {categories.map((cat) => {
          const catMeta = DIMENSION_CATEGORY_META[cat];
          const dims = DIMENSIONS_BY_CATEGORY[cat];
          return (
            <div key={cat} className="flex items-center gap-2">
              {/* Category pill */}
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold text-[10px] uppercase tracking-wider"
                style={{ background: catMeta.color + "20", color: catMeta.color, border: `1px solid ${catMeta.color}40` }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ background: catMeta.color }}
                />
                {catMeta.label}
              </span>
              {/* Dimension dots */}
              <span className="text-muted-foreground">
                {dims.map((dim, i) => {
                  const meta = DIMENSION_META[dim];
                  return (
                    <span key={dim} className="inline-flex items-center gap-1">
                      {i > 0 && <span className="mx-0.5 opacity-40">·</span>}
                      <span
                        className="inline-block w-1.5 h-1.5 rounded-full"
                        style={{ background: meta.color }}
                      />
                      <span style={{ color: meta.color }}>{meta.shortLabel}</span>
                    </span>
                  );
                })}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {categories.map((cat) => {
        const catMeta = DIMENSION_CATEGORY_META[cat];
        const dims = DIMENSIONS_BY_CATEGORY[cat];
        return (
          <div key={cat}>
            {/* Category header */}
            <div className="flex items-center gap-1.5 mb-1.5">
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: catMeta.color }}
              />
              <span
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: catMeta.color }}
              >
                {catMeta.label}
              </span>
              <span className="text-[10px] text-muted-foreground ml-0.5">
                — {catMeta.description}
              </span>
            </div>

            {/* Dimension rows */}
            <div
              className="pl-4 space-y-1 border-l-2"
              style={{ borderColor: catMeta.color + "40" }}
            >
              {dims.map((dim) => {
                const meta = DIMENSION_META[dim];
                return (
                  <div key={dim} className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: meta.color }}
                    />
                    <span className="text-xs font-medium" style={{ color: meta.color }}>
                      {meta.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Score scale reference */}
      <div className="pt-2 border-t border-border">
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="font-medium">Score scale:</span>
          <div className="flex items-center gap-1">
            <div className="w-8 h-1.5 rounded-full bg-red-300" />
            <span>Low (10–25)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-8 h-1.5 rounded-full bg-amber-300" />
            <span>Mid (26–37)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-8 h-1.5 rounded-full" style={{ background: "#1A7A6D" }} />
            <span>High (38–50)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RadarTaxonomyLegend;
