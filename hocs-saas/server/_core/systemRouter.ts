import { z } from "zod";
import { notifyOwner } from "./notification";
import { adminProcedure, publicProcedure, router } from "./trpc";
import { markExpiredInvitations, writeAuditLog } from "../db";

export const systemRouter = router({
  health: publicProcedure
    .input(
      z.object({
        timestamp: z.number().min(0, "timestamp cannot be negative"),
      })
    )
    .query(() => ({
      ok: true,
    })),

  notifyOwner: adminProcedure
    .input(
      z.object({
        title: z.string().min(1, "title is required"),
        content: z.string().min(1, "content is required"),
      })
    )
    .mutation(async ({ input }) => {
      const delivered = await notifyOwner(input);
      return {
        success: delivered,
      } as const;
    }),

  expireInvitations: publicProcedure.mutation(async () => {
    const expired = await markExpiredInvitations();
    for (const inv of expired) {
      await writeAuditLog({
        orgId: inv.orgId,
        actorId: 0,
        actorName: "System",
        action: "invitation_expired",
        detail: `Invitation to ${inv.email} expired without being accepted.`,
        metadata: { email: inv.email },
      }).catch(() => {});
    }
    return { expired: expired.length, emails: expired.map((e) => e.email) };
  }),
});
