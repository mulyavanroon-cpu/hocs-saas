import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { DIMENSION_META } from "../../shared/hocsInstrument";

// 10-item discovery health check — 2 items per dimension
export const DISCOVERY_ITEMS = [
  {
    id: "d1",
    dimension: "psychological_safety",
    text: "In my organisation, people feel comfortable raising concerns about how AI is being used.",
    type: "attitude",
  },
  {
    id: "d2",
    dimension: "psychological_safety",
    text: "My team openly discusses the risks and limitations of AI tools we use.",
    type: "attitude",
  },
  {
    id: "d3",
    dimension: "growth_orientation",
    text: "My organisation actively invests in building AI literacy across all levels of the workforce.",
    type: "attitude",
  },
  {
    id: "d4",
    dimension: "growth_orientation",
    text: "I feel confident that my colleagues have the knowledge needed to use AI responsibly.",
    type: "attitude",
  },
  {
    id: "d5",
    dimension: "adaptive_flexibility",
    text: "My organisation adapts its AI practices quickly when new guidance or regulations emerge.",
    type: "attitude",
  },
  {
    id: "d6",
    dimension: "adaptive_flexibility",
    text: "We have clear processes for updating AI-related policies in response to changing circumstances.",
    type: "attitude",
  },
  {
    id: "d7",
    dimension: "conscious_ownership",
    text: "There is clear accountability for AI-related decisions and their consequences in my organisation.",
    type: "attitude",
  },
  {
    id: "d8",
    dimension: "conscious_ownership",
    text: "Leaders in my organisation take personal responsibility for ensuring AI is used ethically.",
    type: "attitude",
  },
  {
    id: "d9",
    dimension: "critical_engagement",
    text: "My colleagues regularly question and evaluate the outputs and recommendations of AI systems.",
    type: "attitude",
  },
  {
    id: "d10",
    dimension: "critical_engagement",
    text: "My organisation has mechanisms to detect and correct errors or biases in AI outputs.",
    type: "attitude",
  },
] as const;

function scoreDiscovery(responses: Record<string, number>) {
  const dimensionScores: Record<string, { score: number; items: number }> = {};

  for (const item of DISCOVERY_ITEMS) {
    const score = responses[item.id];
    if (score === undefined) continue;
    if (!dimensionScores[item.dimension]) {
      dimensionScores[item.dimension] = { score: 0, items: 0 };
    }
    dimensionScores[item.dimension].score += score;
    dimensionScores[item.dimension].items += 1;
  }

  const dimensions = Object.entries(dimensionScores).map(([dim, data]) => {
    // Normalise to 10-50 scale (2 items × 5 max = 10, scale to 50)
    const normalised = (data.score / (data.items * 5)) * 50;
    const meta = DIMENSION_META[dim as keyof typeof DIMENSION_META];
    let classification: "high_vulnerability" | "moderate_vulnerability" | "low_vulnerability";
    if (normalised < 25) classification = "high_vulnerability";
    else if (normalised < 37.5) classification = "moderate_vulnerability";
    else classification = "low_vulnerability";

    return {
      dimension: dim,
      label: meta?.label ?? dim,
      category: meta?.category ?? "structural_mediator",
      score: Math.round(normalised * 10) / 10,
      classification,
      euAiActArticles: meta?.euAiActArticles ?? [],
    };
  });

  const overallScore = dimensions.reduce((sum, d) => sum + d.score, 0);
  // Scale to 50-250 range (5 dimensions × 50 max)
  let maturityLevel: "developing" | "emerging" | "established" | "optimised";
  if (overallScore < 110) maturityLevel = "developing";
  else if (overallScore < 170) maturityLevel = "emerging";
  else if (overallScore < 210) maturityLevel = "established";
  else maturityLevel = "optimised";

  const weakestDimension = [...dimensions].sort((a, b) => a.score - b.score)[0];
  const strongestDimension = [...dimensions].sort((a, b) => b.score - a.score)[0];

  return {
    overallScore: Math.round(overallScore),
    maturityLevel,
    dimensions,
    weakestDimension,
    strongestDimension,
  };
}

export const discoveryRouter = router({
  getItems: publicProcedure.query(() => DISCOVERY_ITEMS),

  score: publicProcedure
    .input(
      z.object({
        responses: z.record(z.string(), z.number().min(1).max(5)),
        orgName: z.string().optional(),
        industry: z.string().optional(),
        email: z.string().email().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const result = scoreDiscovery(input.responses);
      return {
        ...result,
        orgName: input.orgName,
        industry: input.industry,
        email: input.email,
        completedAt: new Date().toISOString(),
      };
    }),
});
