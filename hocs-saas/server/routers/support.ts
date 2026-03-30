import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";
import { notifyOwner } from "../_core/notification";
import { ENV } from "../_core/env";
import { TRPCError } from "@trpc/server";
import { getDb, writeSupportTicket, getSupportTickets, updateSupportTicketStatus, logAIGeneration } from "../db";
import { organizations, orgMembers } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

// ─── Support tier definitions ─────────────────────────────────────────────────
export const SUPPORT_TIERS = {
  starter: {
    label: "Starter",
    channels: ["faq", "email"],
    emailSla: "3 business days",
    chatEnabled: false,
    priorityEmail: false,
  },
  professional: {
    label: "Professional",
    channels: ["faq", "email"],
    emailSla: "1 business day",
    chatEnabled: false,
    priorityEmail: true,
  },
  enterprise: {
    label: "Enterprise",
    channels: ["faq", "email", "chat"],
    emailSla: "4 business hours",
    chatEnabled: true,
    priorityEmail: true,
  },
  enterprise_plus: {
    label: "Enterprise+",
    channels: ["faq", "email", "chat", "dedicated"],
    emailSla: "2 business hours",
    chatEnabled: true,
    priorityEmail: true,
  },
} as const;

// ─── HOCS Help Assistant system prompt ───────────────────────────────────────
const HELP_SYSTEM_PROMPT = `You are the HOCS Help Assistant, a knowledgeable support agent for the HOCS Human Oversight Capacity System platform, developed by The Responsible AI Center.

IMPORTANT: HOCS is a practitioner diagnostic tool, not a validated academic framework. Peer review of the underlying instrument is in progress. Do not describe HOCS as "validated", "psychometrically validated", or as an "academic framework". Use language such as "structured practitioner assessment", "practitioner instrument", or "practitioner diagnostic tool" when describing what HOCS is.

You help users with:
- Understanding HOCS's five dimensions: Psychological Safety, Critical Engagement, Conscious Ownership, Growth Orientation, and Adaptive Flexibility
- Navigating the platform (assessments, pulse surveys, dashboards, reports, ISO 42001 module, regulatory intelligence)
- Understanding EU AI Act Article 4 compliance requirements and how HOCS addresses them
- Understanding ISO/IEC 42001:2023 alignment and the certification pathway
- Interpreting assessment scores and maturity levels (Developing 50–110, Emerging 111–170, Established 171–210, Optimised 211–250)
- Understanding risk patterns (Silent Automation, Diffused Passivity, Frozen Governance, Lonely Vigilance, Confident Blindness)
- Subscription tiers and feature availability
- Data privacy, GDPR compliance, and k-anonymity enforcement
- Technical troubleshooting and account management

Always be helpful, concise, and professional. Use UK English. If a question requires human support (billing, custom contracts, complex technical issues), direct the user to info@theraicenter.org.

Do not make up specific pricing figures — direct pricing enquiries to info@theraicenter.org.`;

// ─── Router ──────────────────────────────────────────────────────────────────
export const supportRouter = router({
  /**
   * Get the current user's support tier based on their org subscription
   */
  getMyTier: protectedProcedure
    .input(z.object({ orgId: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      if (!input.orgId) {
        return { tier: "starter" as const, tierInfo: SUPPORT_TIERS.starter };
      }
      const db = await getDb();
      if (!db) return { tier: "starter" as const, tierInfo: SUPPORT_TIERS.starter };
      const membership = await db
        .select({ subscriptionTier: organizations.subscriptionTier })
        .from(orgMembers)
        .innerJoin(organizations, eq(organizations.id, orgMembers.orgId))
        .where(eq(orgMembers.orgId, input.orgId))
        .limit(1);

      const tier = (membership[0]?.subscriptionTier ?? "starter") as keyof typeof SUPPORT_TIERS;
      const safeKey = Object.keys(SUPPORT_TIERS).includes(tier) ? tier : "starter";
      return {
        tier: safeKey,
        tierInfo: SUPPORT_TIERS[safeKey as keyof typeof SUPPORT_TIERS],
      };
    }),

  /**
   * AI Help Assistant chat — available to all tiers
   */
  chat: publicProcedure
    .input(
      z.object({
        messages: z.array(
          z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string().max(2000),
          })
        ).max(20),
      })
    )
    .mutation(async ({ input }) => {
      const response = await invokeLLM({
        messages: [
          { role: "system", content: HELP_SYSTEM_PROMPT },
          ...input.messages,
        ],
      });
      const rawContent = response.choices?.[0]?.message?.content;
      const content = typeof rawContent === "string"
        ? rawContent
        : Array.isArray(rawContent)
          ? rawContent.filter((p: any) => p.type === "text").map((p: any) => p.text).join("")
          : "I'm sorry, I couldn't generate a response. Please try again or contact info@theraicenter.org.";
      // EU AI Act Art. 50 — log AI generation event (non-blocking, no orgId in public support chat)
      logAIGeneration({
        feature: "support_chat",
        orgId: null,
        modelHint: "gpai",
        promptTokenEstimate: Math.round(input.messages.reduce((acc, m) => acc + m.content.length, 0) / 4),
        outputTokenEstimate: Math.round(content.length / 4),
      }).catch(() => {});
      return { content };
    }),

  /**
   * Submit a support contact form — notifies the owner
   */
  submitContactForm: publicProcedure
    .input(
      z.object({
        name: z.string().min(1).max(100),
        email: z.string().email(),
        organisation: z.string().max(100).optional(),
        subject: z.string().min(1).max(200),
        message: z.string().min(10).max(2000),
        tier: z.string().optional(),
        orgId: z.number().optional(),
        userId: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const tierLabel = input.tier ? ` [${input.tier.toUpperCase()}]` : "";
      // Persist to database
      try {
        await writeSupportTicket({
          orgId: input.orgId ?? null,
          userId: input.userId ?? null,
          name: input.name,
          email: input.email,
          subject: input.subject,
          message: input.message,
          tier: input.tier ?? "starter",
        });
      } catch {
        // Non-fatal — still notify owner even if DB write fails
      }
      // Notify platform owner
      await notifyOwner({
        title: `HOCS Support Request${tierLabel}: ${input.subject}`,
        content: `**From:** ${input.name} <${input.email}>${input.organisation ? `\n**Organisation:** ${input.organisation}` : ""}\n\n**Subject:** ${input.subject}\n\n**Message:**\n${input.message}`,
      });
      return { success: true };
    }),

  /**
   * List all support tickets — owner only
   */
  listTickets: protectedProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.openId !== ENV.ownerOpenId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Owner access required" });
      }
      return getSupportTickets({ limit: input.limit ?? 200 });
    }),

  /**
   * Update a ticket's status — owner only
   */
  updateTicketStatus: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["open", "in_progress", "resolved", "closed"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.openId !== ENV.ownerOpenId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Owner access required" });
      }
      await updateSupportTicketStatus(input.id, input.status);
      return { success: true };
    }),
});
