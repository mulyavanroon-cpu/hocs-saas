import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getAssessmentById,
  getAssessmentResult,
  getDimensionScores,
  getAssessmentResponses,
  getNarrativeInsight,
  upsertNarrativeInsight,
  getOrgScoreTrend,
  getBenchmarkData,
  getUserOrgRole,
  getOrganizationById,
} from "../db";

// Privacy rule 5.3: Dimension_Score, Risk_Pattern, and narrative insights
// are only visible to users with matching org_id and role ≥ Manager.
async function requireInsightsAccess(userId: number, assessmentId: number) {
  const assessment = await getAssessmentById(assessmentId);
  if (!assessment) throw new TRPCError({ code: "NOT_FOUND" });
  const role = await getUserOrgRole(userId, assessment.orgId);
  if (!role) throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this organisation." });
  const roleOrder = { respondent: 0, manager: 1, admin: 2 };
  if (roleOrder[role] < roleOrder["manager"]) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Manager or above required to access assessment insights." });
  }
  return assessment;
}
import { invokeLLM } from "../_core/llm";
import { DIMENSION_META } from "../../shared/hocsInstrument";
import { logAIGeneration } from "../db";

// ─── Narrative Insights ───────────────────────────────────────────────────────

export const insightsRouter = router({
  // Get or generate LLM narrative for an assessment
  getNarrative: protectedProcedure
    .input(z.object({ assessmentId: z.number() }))
    .query(async ({ ctx, input }) => {
      // Privacy rule 5.3: Dimension_Score visible to matching org_id and role ≥ Manager
      await requireInsightsAccess(ctx.user.id, input.assessmentId);

      // Check cache
      const cached = await getNarrativeInsight(input.assessmentId);
      if (cached) return cached;

      return null; // Not yet generated
    }),

  generateNarrative: protectedProcedure
    .input(
      z.object({
        assessmentId: z.number(),
        orgName: z.string().optional(),
        industry: z.string().optional(),
        sizeBand: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Privacy rule 5.3: Dimension_Score visible to matching org_id and role ≥ Manager
      const assessment = await requireInsightsAccess(ctx.user.id, input.assessmentId);

      const [result, dimScores, responses] = await Promise.all([
        getAssessmentResult(input.assessmentId),
        getDimensionScores(input.assessmentId),
        getAssessmentResponses(input.assessmentId),
      ]);

      if (!result) throw new TRPCError({ code: "BAD_REQUEST", message: "No results available yet." });

      // Build score summary for LLM
      const scoreLines = dimScores.map((ds) => {
        const meta = DIMENSION_META[ds.dimension as keyof typeof DIMENSION_META];
        return `- ${meta?.label ?? ds.dimension}: ${ds.compositeScore.toFixed(1)}/50 (${ds.classification.replace(/_/g, " ")})`;
      });

      // Collect Section G free-text responses
      const sectionGTexts: string[] = [];
      for (const r of responses) {
        if (r.sectionG && typeof r.sectionG === "object") {
          const g = r.sectionG as Record<string, string>;
          Object.values(g).forEach((v) => {
            if (typeof v === "string" && v.trim().length > 20) {
              sectionGTexts.push(v.trim());
            }
          });
        }
      }

      const orgContext = [
        input.orgName ? `Organisation: ${input.orgName}` : "",
        input.industry ? `Industry: ${input.industry.replace(/_/g, " ")}` : "",
        input.sizeBand ? `Size: ${input.sizeBand.replace(/_/g, " ")} employees` : "",
      ]
        .filter(Boolean)
        .join(", ");

      // Generate overall narrative
      const overallPrompt = `You are an expert AI governance consultant writing a professional assessment interpretation for a client report.

${orgContext ? `Context: ${orgContext}` : ""}
Overall Human Oversight Capacity Score: ${result.overallScore.toFixed(0)}/250 — ${result.maturityLevel.replace(/_/g, " ")} level

Dimensional scores:
${scoreLines.join("\n")}

Write a concise, professional 2-paragraph narrative (max 120 words total) interpreting these results. 
Paragraph 1: Describe the overall governance posture and what the score pattern reveals about the organisation's AI readiness culture.
Paragraph 2: Identify the most critical area for attention and the strategic opportunity it represents.
Write in third person ("the organisation"), use plain business language, avoid jargon. Do not repeat the scores verbatim.`;

      const overallResponse = await invokeLLM({
        messages: [
          { role: "system", content: "You are a professional AI governance consultant. Write concise, insightful, and actionable assessment narratives." },
          { role: "user", content: overallPrompt },
        ],
      });
      const rawOverall = overallResponse.choices?.[0]?.message?.content ?? "";
      const overallNarrative = typeof rawOverall === "string" ? rawOverall : "";

      // Generate per-dimension narratives
      const dimensionNarratives: Record<string, string> = {};
      for (const ds of dimScores) {
        const meta = DIMENSION_META[ds.dimension as keyof typeof DIMENSION_META];
        const dimPrompt = `Write a single concise sentence (max 30 words) interpreting a score of ${ds.compositeScore.toFixed(1)}/50 on the "${meta?.label}" dimension of AI governance readiness. Classification: ${ds.classification.replace(/_/g, " ")}. Be specific about what this means for the organisation's governance posture.`;
        const dimResponse = await invokeLLM({
          messages: [
            { role: "system", content: "You are a professional AI governance consultant. Write concise dimension-level score interpretations." },
            { role: "user", content: dimPrompt },
          ],
        });
        const rawDim = dimResponse.choices?.[0]?.message?.content ?? "";
        dimensionNarratives[ds.dimension] = typeof rawDim === "string" ? rawDim : "";
      }

      // Analyse Section G themes if available
      let sectionGThemes: unknown = null;
      if (sectionGTexts.length >= 3) {
        const themesPrompt = `You are analysing free-text responses from an AI governance assessment. Identify the top 3 themes from these ${sectionGTexts.length} responses.

Responses:
${sectionGTexts.slice(0, 20).map((t, i) => `${i + 1}. "${t}"`).join("\n")}

Return a JSON array of exactly 3 theme objects, each with:
- "theme": a 4-6 word theme label
- "description": one sentence explaining the theme (max 20 words)
- "sentiment": "positive" | "neutral" | "concern"

Return only valid JSON, no other text.`;

        try {
          const themesResponse = await invokeLLM({
            messages: [
              { role: "system", content: "You are an expert at qualitative theme analysis. Return only valid JSON." },
              { role: "user", content: themesPrompt },
            ],
            response_format: { type: "json_object" } as any,
          });
          const rawThemes = themesResponse.choices?.[0]?.message?.content ?? "[]";
          const content = typeof rawThemes === "string" ? rawThemes : "[]";
          const parsed = JSON.parse(content);
          sectionGThemes = Array.isArray(parsed) ? parsed : parsed.themes ?? [];
        } catch {
          sectionGThemes = [];
        }
      }

      // Save to DB
      await upsertNarrativeInsight({
        assessmentId: input.assessmentId,
        orgId: assessment.orgId,
        overallNarrative,
        dimensionNarratives,
        sectionGThemes,
      });

      // EU AI Act Art. 50 — log AI generation event (non-blocking)
      logAIGeneration({
        feature: "narrative_insights",
        orgId: assessment.orgId,
        modelHint: "gpai",
        promptTokenEstimate: Math.round(overallPrompt.length / 4),
        outputTokenEstimate: Math.round(overallNarrative.length / 4),
      }).catch(() => {});

      return {
        overallNarrative,
        dimensionNarratives,
        sectionGThemes,
        generatedAt: new Date(),
      };
    }),

  // Generate personalised AI recommendations based on score patterns, org context, and industry
  generateRecommendations: protectedProcedure
    .input(
      z.object({
        assessmentId: z.number(),
        orgName: z.string().optional(),
        industry: z.string().optional(),
        sizeBand: z.string().optional(),
        subscriptionTier: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Privacy rule 5.3: Dimension_Score visible to matching org_id and role ≥ Manager
      const assessment = await requireInsightsAccess(ctx.user.id, input.assessmentId);

      const [result, dimScores] = await Promise.all([
        getAssessmentResult(input.assessmentId),
        getDimensionScores(input.assessmentId),
      ]);

      if (!result) throw new TRPCError({ code: "BAD_REQUEST", message: "No results available yet." });

      // Sort dimensions by score ascending (lowest first = highest priority)
      const sortedDims = [...dimScores].sort((a, b) => a.compositeScore - b.compositeScore);
      const weakestDims = sortedDims.slice(0, 3);
      const strongestDims = sortedDims.slice(-2);

      const dimSummary = dimScores.map((ds) => {
        const meta = DIMENSION_META[ds.dimension as keyof typeof DIMENSION_META];
        return `${meta?.label ?? ds.dimension}: ${ds.compositeScore.toFixed(1)}/50 (${ds.classification.replace(/_/g, " ")})`;
      }).join("; ");

      const orgContext = [
        input.orgName ? `Organisation: ${input.orgName}` : "",
        input.industry ? `Industry: ${input.industry.replace(/_/g, " ")}` : "",
        input.sizeBand ? `Size: ${input.sizeBand.replace(/_/g, " ")} employees` : "",
        `Maturity level: ${result.maturityLevel.replace(/_/g, " ")}`,
        `Overall score: ${result.overallScore.toFixed(0)}/250`,
      ].filter(Boolean).join(" | ");

      const prompt = `You are an expert AI governance consultant generating personalised intervention recommendations for a client.

${orgContext}
Dimension scores: ${dimSummary}

Priority areas (lowest scores): ${weakestDims.map((d) => {
        const meta = DIMENSION_META[d.dimension as keyof typeof DIMENSION_META];
        return `${meta?.label ?? d.dimension} (${d.compositeScore.toFixed(1)}/50)`;
      }).join(", ")}

Strengths to leverage: ${strongestDims.map((d) => {
        const meta = DIMENSION_META[d.dimension as keyof typeof DIMENSION_META];
        return `${meta?.label ?? d.dimension} (${d.compositeScore.toFixed(1)}/50)`;
      }).join(", ")}

Generate exactly 5 personalised recommendations. Each recommendation must be:
- Specific to this organisation's score pattern and context
- Actionable within 90 days
- Calibrated to organisation size and industry
- Grounded in EU AI Act Article 4 obligations where relevant

Return a JSON object with a "recommendations" array. Each item has:
- "title": 5-8 word action title
- "description": 2-3 sentence explanation of what to do and why (max 60 words)
- "dimension": the primary HOCS dimension this addresses (one of: psychological_safety, growth_orientation, adaptive_flexibility, conscious_ownership, critical_engagement)
- "priority": "high" | "medium" | "low"
- "timeframe": "immediate" | "30_days" | "60_days" | "90_days"
- "effort": "low" | "medium" | "high"

Return only valid JSON.`;

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are an expert AI governance consultant. Generate personalised, actionable recommendations. Return only valid JSON." },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" } as any,
      });

      const raw = response.choices?.[0]?.message?.content ?? "{}";
      const content = typeof raw === "string" ? raw : "{}";
      // EU AI Act Art. 50 — log AI generation event (non-blocking)
      logAIGeneration({
        feature: "ai_recommendations",
        orgId: assessment.orgId,
        modelHint: "gpai",
        promptTokenEstimate: Math.round(prompt.length / 4),
        outputTokenEstimate: Math.round(content.length / 4),
      }).catch(() => {});
      try {
        const parsed = JSON.parse(content);
        const recommendations = Array.isArray(parsed.recommendations) ? parsed.recommendations : [];
        return { recommendations, generatedAt: new Date() };
      } catch {
        return { recommendations: [], generatedAt: new Date() };
      }
    }),

  // Analyse Section G free-text responses for themes, sentiment, and concerns
  analyseReflections: protectedProcedure
    .input(z.object({ assessmentId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Privacy rule 5.3: Response data (Section G) only accessible via aggregation to manager+
      const assessment = await requireInsightsAccess(ctx.user.id, input.assessmentId);

      const responses = await getAssessmentResponses(input.assessmentId);

      // Collect all Section G responses
      const allTexts: Array<{ question: string; text: string }> = [];
      const questionLabels: Record<string, string> = {
        G1: "What excites you most about AI in your organisation?",
        G2: "What concerns you most about AI adoption?",
        G3: "What would help you feel more confident working with AI?",
        G4: "How is AI currently affecting your day-to-day work?",
        G5: "What does responsible AI use mean to you?",
      };

      for (const r of responses) {
        if (r.sectionG && typeof r.sectionG === "object") {
          const g = r.sectionG as Record<string, string>;
          for (const [key, value] of Object.entries(g)) {
            if (typeof value === "string" && value.trim().length > 15) {
              allTexts.push({
                question: questionLabels[key] ?? key,
                text: value.trim(),
              });
            }
          }
        }
      }

      if (allTexts.length < 5) {
        return {
          themes: [],
          sentimentSummary: null,
          concerns: [],
          positives: [],
          responseCount: allTexts.length,
          message: "Insufficient free-text responses for theme analysis (minimum 5 required).",
        };
      }

      // Group by question for structured analysis
      const byQuestion: Record<string, string[]> = {};
      for (const item of allTexts) {
        if (!byQuestion[item.question]) byQuestion[item.question] = [];
        byQuestion[item.question].push(item.text);
      }

      const prompt = `You are an expert organisational psychologist analysing free-text responses from an AI governance assessment.

Total responses: ${allTexts.length} across ${Object.keys(byQuestion).length} questions.

Sample responses by question:
${Object.entries(byQuestion).map(([q, texts]) => `
Question: "${q}"
Responses (${texts.length} total, showing up to 5):
${texts.slice(0, 5).map((t, i) => `  ${i + 1}. "${t}"`).join("\n")}`).join("\n")}

Perform a comprehensive qualitative analysis and return a JSON object with:
- "themes": array of 4-5 theme objects, each with:
  - "theme": 4-6 word label
  - "description": 1-2 sentences explaining the theme (max 40 words)
  - "sentiment": "positive" | "neutral" | "concern"
  - "frequency": "high" | "medium" | "low" (how common across responses)
  - "exampleQuote": a representative anonymised quote (max 20 words)
- "sentimentSummary": object with:
  - "overall": "positive" | "mixed" | "cautious" | "concerned"
  - "summary": 2-3 sentence overall sentiment narrative (max 60 words)
  - "positivePercent": estimated % of responses with positive sentiment (0-100)
  - "concernPercent": estimated % of responses expressing concern (0-100)
- "concerns": array of up to 3 specific organisational concerns identified (strings, max 15 words each)
- "positives": array of up to 3 specific positive signals identified (strings, max 15 words each)

Return only valid JSON.`;

      try {
        const response = await invokeLLM({
          messages: [
            { role: "system", content: "You are an expert organisational psychologist. Analyse qualitative data and return only valid JSON." },
            { role: "user", content: prompt },
          ],
          response_format: { type: "json_object" } as any,
        });

        const raw = response.choices?.[0]?.message?.content ?? "{}";
        const content = typeof raw === "string" ? raw : "{}";
        const parsed = JSON.parse(content);
        // EU AI Act Art. 50 — log AI generation event (non-blocking)
        logAIGeneration({
          feature: "reflective_analysis",
          orgId: assessment.orgId,
          modelHint: "gpai",
          promptTokenEstimate: Math.round(prompt.length / 4),
          outputTokenEstimate: Math.round(content.length / 4),
        }).catch(() => {});
        return {
          themes: parsed.themes ?? [],
          sentimentSummary: parsed.sentimentSummary ?? null,
          concerns: parsed.concerns ?? [],
          positives: parsed.positives ?? [],
          responseCount: allTexts.length,
          message: null,
        };
      } catch {
        return {
          themes: [],
          sentimentSummary: null,
          concerns: [],
          positives: [],
          responseCount: allTexts.length,
          message: "Analysis failed. Please try again.",
        };
      }
    }),

  // Get score trend across all assessments for an org
  getScoreTrend: protectedProcedure
    .input(z.object({ orgId: z.number() }))
    .query(async ({ ctx, input }) => {
      // Privacy rule 5.3: Dimension_Score visible to matching org_id and role ≥ Manager
      const role = await getUserOrgRole(ctx.user.id, input.orgId);
      if (!role) throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this organisation." });
      const roleOrder = { respondent: 0, manager: 1, admin: 2 };
      if (roleOrder[role] < roleOrder["manager"]) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Manager or above required." });
      }
      return getOrgScoreTrend(input.orgId);
    }),

  // Get benchmark comparison for trend overlay
  // Privacy rule 5.3: Benchmark_Data visible to all subscribed organisations
  getBenchmarkForTrend: protectedProcedure
    .input(z.object({ industry: z.string(), sizeBand: z.string(), orgId: z.number() }))
    .query(async ({ ctx, input }) => {
      const role = await getUserOrgRole(ctx.user.id, input.orgId);
      if (!role) throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this organisation." });
      const org = await getOrganizationById(input.orgId);
      if (!org || org.subscriptionTier === "starter") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Benchmark data requires a Professional or Enterprise subscription." });
      }
      return getBenchmarkData(input.industry, input.sizeBand);
    }),
});
