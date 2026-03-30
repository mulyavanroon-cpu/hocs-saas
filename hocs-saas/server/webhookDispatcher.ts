/**
 * server/webhookDispatcher.ts
 * Dispatches webhook payloads to all active webhooks registered for a given event.
 * Fire-and-forget — failures are logged and failure counts incremented.
 */

import { getActiveWebhooksForEvent, markWebhookTriggered, incrementWebhookFailure } from "./db";
import crypto from "crypto";

export interface WebhookPayload {
  event: string;
  orgId: number;
  timestamp: string;
  data: Record<string, unknown>;
}

/**
 * Dispatch a webhook event to all registered active webhooks for the given org and event.
 * Supports HMAC-SHA256 signing via the webhook secret.
 */
export async function dispatchWebhookEvent(
  orgId: number,
  event: string,
  data: Record<string, unknown>
): Promise<void> {
  try {
    const hooks = await getActiveWebhooksForEvent(orgId, event);
    if (hooks.length === 0) return;

    const payload: WebhookPayload = {
      event,
      orgId,
      timestamp: new Date().toISOString(),
      data,
    };
    const body = JSON.stringify(payload);

    await Promise.allSettled(
      hooks.map(async (hook) => {
        try {
          const headers: Record<string, string> = {
            "Content-Type": "application/json",
            "User-Agent": "HOCS-Webhook/1.0",
            "X-HOCS-Event": event,
            "X-HOCS-Delivery": crypto.randomUUID(),
            "X-HOCS-Timestamp": payload.timestamp,
          };

          if (hook.secret) {
            const sig = crypto
              .createHmac("sha256", hook.secret)
              .update(body)
              .digest("hex");
            headers["X-HOCS-Signature"] = `sha256=${sig}`;
          }

          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 10_000);

          const res = await fetch(hook.url, {
            method: "POST",
            headers,
            body,
            signal: controller.signal,
          });
          clearTimeout(timeout);

          if (res.ok) {
            await markWebhookTriggered(hook.id);
            console.log(`[webhook] Delivered ${event} to ${hook.url} (${res.status})`);
          } else {
            console.warn(`[webhook] Non-2xx response from ${hook.url}: ${res.status}`);
            await incrementWebhookFailure(hook.id);
          }
        } catch (err) {
          console.error(`[webhook] Failed to deliver ${event} to ${hook.url}:`, err);
          await incrementWebhookFailure(hook.id);
        }
      })
    );
  } catch (err) {
    console.error("[webhook] dispatchWebhookEvent error:", err);
  }
}
