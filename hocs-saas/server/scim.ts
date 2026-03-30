/**
 * server/scim.ts
 *
 * SCIM 2.0 (System for Cross-domain Identity Management) provisioning endpoints.
 * Enables Azure AD, Okta, and other IdPs to automatically manage user lifecycle
 * (create, update, deactivate) for Enterprise and Enterprise+ organisations.
 *
 * Endpoints:
 *   GET    /api/scim/v2/Users          – list users for org
 *   POST   /api/scim/v2/Users          – create/invite user
 *   GET    /api/scim/v2/Users/:id      – get single user
 *   PUT    /api/scim/v2/Users/:id      – full update
 *   PATCH  /api/scim/v2/Users/:id      – partial update (handles active=false for deprovisioning)
 *   DELETE /api/scim/v2/Users/:id      – deprovision user
 *
 * Authentication: Bearer token validated against api_keys table (scope: "scim").
 * The SCIM token is stored as a hashed API key with scope "scim".
 */

import type { Express, Request, Response } from "express";
import crypto from "crypto";
import {
  getApiKeyByHash,
  touchApiKeyLastUsed,
  getOrgMembers,
  addOrgMember,
  removeOrgMember,
  upsertUser,
  getUserByOpenId,
  getDb,
} from "./db";
import { users, orgMembers } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

// ─── SCIM constants ───────────────────────────────────────────────────────────

const SCIM_SCHEMA_USER = "urn:ietf:params:scim:schemas:core:2.0:User";
const SCIM_SCHEMA_LIST = "urn:ietf:params:scim:api:messages:2.0:ListResponse";
const SCIM_SCHEMA_ERROR = "urn:ietf:params:scim:api:messages:2.0:Error";

// ─── Auth middleware ──────────────────────────────────────────────────────────

/**
 * Validates the Bearer token in the Authorization header against the api_keys table.
 * Returns the API key record (including orgId) if valid, or null if invalid.
 */
async function validateScimToken(
  req: Request
): Promise<{ orgId: number; keyId: number } | null> {
  const authHeader = req.headers.authorization ?? "";
  if (!authHeader.startsWith("Bearer ")) return null;

  const rawToken = authHeader.slice(7).trim();
  if (!rawToken) return null;

  // Hash the raw token to compare against stored hash
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const key = await getApiKeyByHash(tokenHash);
  if (!key) return null;

  // Check that the key has the "scim" scope
  let scopes: string[] = [];
  try {
    scopes = JSON.parse(key.scopes ?? "[]");
  } catch {
    scopes = [];
  }
  if (!scopes.includes("scim")) return null;

  // Touch last used
  await touchApiKeyLastUsed(key.id);

  return { orgId: key.orgId, keyId: key.id };
}

// ─── SCIM response helpers ────────────────────────────────────────────────────

function scimError(res: Response, status: number, detail: string) {
  res.status(status).json({
    schemas: [SCIM_SCHEMA_ERROR],
    status: String(status),
    detail,
  });
}

function userToScim(
  user: { id: number; openId: string; name: string | null; email: string | null; createdAt: Date },
  orgId: number,
  active: boolean = true
) {
  const nameParts = (user.name ?? "").split(" ");
  const givenName = nameParts[0] ?? "";
  const familyName = nameParts.slice(1).join(" ") || "";

  return {
    schemas: [SCIM_SCHEMA_USER],
    id: String(user.id),
    externalId: user.openId,
    userName: user.email ?? user.openId,
    name: {
      formatted: user.name ?? "",
      givenName,
      familyName,
    },
    emails: user.email
      ? [{ value: user.email, primary: true, type: "work" }]
      : [],
    active,
    meta: {
      resourceType: "User",
      created: user.createdAt?.toISOString() ?? new Date().toISOString(),
      lastModified: user.createdAt?.toISOString() ?? new Date().toISOString(),
      location: `/api/scim/v2/Users/${user.id}`,
    },
  };
}

// ─── Route registration ───────────────────────────────────────────────────────

export function registerScimRoutes(app: Express) {
  // All SCIM routes share the same auth check
  async function scimAuth(req: Request, res: Response): Promise<{ orgId: number } | null> {
    const auth = await validateScimToken(req);
    if (!auth) {
      scimError(res, 401, "Invalid or missing SCIM bearer token.");
      return null;
    }
    return auth;
  }

  /**
   * GET /api/scim/v2/Users
   * List all users provisioned for the authenticated organisation.
   * Supports ?filter=userName eq "email@example.com" for IdP lookups.
   */
  app.get("/api/scim/v2/Users", async (req: Request, res: Response) => {
    const auth = await scimAuth(req, res);
    if (!auth) return;

    try {
      const db = await getDb();
      if (!db) return scimError(res, 503, "Database unavailable.");

      const members = await getOrgMembers(auth.orgId);

      // Apply simple filter: ?filter=userName eq "email"
      const filterParam = req.query.filter as string | undefined;
      let filtered = members;
      if (filterParam) {
        const match = filterParam.match(/userName\s+eq\s+"([^"]+)"/i);
        if (match) {
          const targetEmail = match[1].toLowerCase();
          filtered = members.filter(
            (m) => (m.user.email ?? "").toLowerCase() === targetEmail
          );
        }
      }

      const startIndex = parseInt(String(req.query.startIndex ?? "1"), 10);
      const count = parseInt(String(req.query.count ?? "100"), 10);
      const paginated = filtered.slice(startIndex - 1, startIndex - 1 + count);

      res.json({
        schemas: [SCIM_SCHEMA_LIST],
        totalResults: filtered.length,
        startIndex,
        itemsPerPage: paginated.length,
        Resources: paginated.map((m) => userToScim(m.user, auth.orgId)),
      });
    } catch (err) {
      console.error("[SCIM] GET /Users error:", err);
      scimError(res, 500, "Internal server error.");
    }
  });

  /**
   * POST /api/scim/v2/Users
   * Create a new user and add them to the organisation.
   * If the user already exists (by email), they are added to the org.
   */
  app.post("/api/scim/v2/Users", async (req: Request, res: Response) => {
    const auth = await scimAuth(req, res);
    if (!auth) return;

    try {
      const body = req.body ?? {};
      const userName: string = body.userName ?? "";
      const emails: Array<{ value: string; primary?: boolean }> = body.emails ?? [];
      const email =
        emails.find((e) => e.primary)?.value ?? emails[0]?.value ?? userName;

      if (!email || !email.includes("@")) {
        return scimError(res, 400, "A valid email address is required (userName or emails[0].value).");
      }

      const nameParts = [body.name?.givenName, body.name?.familyName].filter(Boolean).join(" ");
      const name = body.name?.formatted ?? (nameParts || email.split("@")[0]);

      // Derive a stable openId for SCIM-provisioned users
      const scimOpenId = `scim:${email.toLowerCase()}`;

      // Upsert user record
      await upsertUser({
        openId: scimOpenId,
        name,
        email: email.toLowerCase(),
        loginMethod: "scim",
        lastSignedIn: new Date(),
      });

      // Fetch the user record to get the DB id
      const userRecord = await getUserByOpenId(scimOpenId);
      if (!userRecord) {
        return scimError(res, 500, "Failed to create user record.");
      }

      // Add to org as respondent (default SCIM-provisioned role)
      try {
        await addOrgMember(auth.orgId, userRecord.id, "respondent");
      } catch {
        // May already be a member — ignore duplicate key errors
      }

      res.status(201).json(userToScim(userRecord, auth.orgId));
    } catch (err) {
      console.error("[SCIM] POST /Users error:", err);
      scimError(res, 500, "Internal server error.");
    }
  });

  /**
   * GET /api/scim/v2/Users/:id
   * Retrieve a single user by their DB id.
   */
  app.get("/api/scim/v2/Users/:id", async (req: Request, res: Response) => {
    const auth = await scimAuth(req, res);
    if (!auth) return;

    try {
      const userId = parseInt(req.params.id, 10);
      if (isNaN(userId)) return scimError(res, 400, "Invalid user ID.");

      const db = await getDb();
      if (!db) return scimError(res, 503, "Database unavailable.");

      // Verify user is a member of the authenticated org
      const memberRows = await db
        .select({ user: users })
        .from(orgMembers)
        .innerJoin(users, eq(orgMembers.userId, users.id))
        .where(and(eq(orgMembers.orgId, auth.orgId), eq(orgMembers.userId, userId)))
        .limit(1);

      if (memberRows.length === 0) {
        return scimError(res, 404, `User ${userId} not found in this organisation.`);
      }

      res.json(userToScim(memberRows[0].user, auth.orgId));
    } catch (err) {
      console.error("[SCIM] GET /Users/:id error:", err);
      scimError(res, 500, "Internal server error.");
    }
  });

  /**
   * PUT /api/scim/v2/Users/:id
   * Full replacement update of a user's attributes.
   */
  app.put("/api/scim/v2/Users/:id", async (req: Request, res: Response) => {
    const auth = await scimAuth(req, res);
    if (!auth) return;

    try {
      const userId = parseInt(req.params.id, 10);
      if (isNaN(userId)) return scimError(res, 400, "Invalid user ID.");

      const db = await getDb();
      if (!db) return scimError(res, 503, "Database unavailable.");

      const memberRows = await db
        .select({ user: users })
        .from(orgMembers)
        .innerJoin(users, eq(orgMembers.userId, users.id))
        .where(and(eq(orgMembers.orgId, auth.orgId), eq(orgMembers.userId, userId)))
        .limit(1);

      if (memberRows.length === 0) {
        return scimError(res, 404, `User ${userId} not found in this organisation.`);
      }

      const body = req.body ?? {};
      const emails: Array<{ value: string; primary?: boolean }> = body.emails ?? [];
      const email =
        emails.find((e) => e.primary)?.value ?? emails[0]?.value ?? body.userName;
      const nameParts2 = [body.name?.givenName, body.name?.familyName].filter(Boolean).join(" ");
      const name = body.name?.formatted ?? (nameParts2 || undefined);

      // Update user record
      const updateData: Record<string, unknown> = {};
      if (name) updateData.name = name;
      if (email) updateData.email = email.toLowerCase();

      if (Object.keys(updateData).length > 0) {
        await db.update(users).set(updateData).where(eq(users.id, userId));
      }

      // Handle active=false → deprovision (remove from org)
      if (body.active === false) {
        await removeOrgMember(auth.orgId, userId);
        return res.json({ ...userToScim(memberRows[0].user, auth.orgId), active: false });
      }

      // Fetch updated record
      const updatedRows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      res.json(userToScim(updatedRows[0] ?? memberRows[0].user, auth.orgId));
    } catch (err) {
      console.error("[SCIM] PUT /Users/:id error:", err);
      scimError(res, 500, "Internal server error.");
    }
  });

  /**
   * PATCH /api/scim/v2/Users/:id
   * Partial update using SCIM PATCH operations.
   * Handles the critical active=false deprovisioning operation.
   */
  app.patch("/api/scim/v2/Users/:id", async (req: Request, res: Response) => {
    const auth = await scimAuth(req, res);
    if (!auth) return;

    try {
      const userId = parseInt(req.params.id, 10);
      if (isNaN(userId)) return scimError(res, 400, "Invalid user ID.");

      const db = await getDb();
      if (!db) return scimError(res, 503, "Database unavailable.");

      const memberRows = await db
        .select({ user: users })
        .from(orgMembers)
        .innerJoin(users, eq(orgMembers.userId, users.id))
        .where(and(eq(orgMembers.orgId, auth.orgId), eq(orgMembers.userId, userId)))
        .limit(1);

      if (memberRows.length === 0) {
        return scimError(res, 404, `User ${userId} not found in this organisation.`);
      }

      const body = req.body ?? {};
      const operations: Array<{ op: string; path?: string; value: unknown }> =
        body.Operations ?? [];

      let deprovisioned = false;
      const updateData: Record<string, unknown> = {};

      for (const op of operations) {
        const opLower = (op.op ?? "").toLowerCase();

        if (opLower === "replace" || opLower === "add") {
          if (op.path === "active" && op.value === false) {
            deprovisioned = true;
          } else if (op.path === "name.formatted" && typeof op.value === "string") {
            updateData.name = op.value;
          } else if (op.path === "emails[type eq \"work\"].value" && typeof op.value === "string") {
            updateData.email = (op.value as string).toLowerCase();
          } else if (typeof op.value === "object" && op.value !== null) {
            // Handle object-form operations (e.g. { active: false, name: { ... } })
            const val = op.value as Record<string, unknown>;
            if (val.active === false) deprovisioned = true;
            if (val.name && typeof val.name === "object") {
              const n = val.name as Record<string, string>;
              const formatted = n.formatted ?? [n.givenName, n.familyName].filter(Boolean).join(" ");
              if (formatted) updateData.name = formatted;
            }
            if (val.emails && Array.isArray(val.emails)) {
              const primaryEmail = (val.emails as Array<{ value: string; primary?: boolean }>)
                .find((e) => e.primary)?.value ?? (val.emails as Array<{ value: string }>)[0]?.value;
              if (primaryEmail) updateData.email = primaryEmail.toLowerCase();
            }
          }
        }
      }

      if (Object.keys(updateData).length > 0) {
        await db.update(users).set(updateData).where(eq(users.id, userId));
      }

      if (deprovisioned) {
        await removeOrgMember(auth.orgId, userId);
        console.log(`[SCIM] Deprovisioned user ${userId} from org ${auth.orgId}`);
        return res.json({ ...userToScim(memberRows[0].user, auth.orgId), active: false });
      }

      const updatedRows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      res.json(userToScim(updatedRows[0] ?? memberRows[0].user, auth.orgId));
    } catch (err) {
      console.error("[SCIM] PATCH /Users/:id error:", err);
      scimError(res, 500, "Internal server error.");
    }
  });

  /**
   * DELETE /api/scim/v2/Users/:id
   * Remove a user from the organisation (deprovision).
   * The user record itself is retained for audit purposes.
   */
  app.delete("/api/scim/v2/Users/:id", async (req: Request, res: Response) => {
    const auth = await scimAuth(req, res);
    if (!auth) return;

    try {
      const userId = parseInt(req.params.id, 10);
      if (isNaN(userId)) return scimError(res, 400, "Invalid user ID.");

      const db = await getDb();
      if (!db) return scimError(res, 503, "Database unavailable.");

      // Verify membership before removing
      const memberRows = await db
        .select({ user: users })
        .from(orgMembers)
        .innerJoin(users, eq(orgMembers.userId, users.id))
        .where(and(eq(orgMembers.orgId, auth.orgId), eq(orgMembers.userId, userId)))
        .limit(1);

      if (memberRows.length === 0) {
        return scimError(res, 404, `User ${userId} not found in this organisation.`);
      }

      await removeOrgMember(auth.orgId, userId);
      console.log(`[SCIM] Deleted (deprovisioned) user ${userId} from org ${auth.orgId}`);

      // 204 No Content per SCIM spec
      res.status(204).send();
    } catch (err) {
      console.error("[SCIM] DELETE /Users/:id error:", err);
      scimError(res, 500, "Internal server error.");
    }
  });

  /**
   * GET /api/scim/v2/ServiceProviderConfig
   * Returns the SCIM service provider configuration document.
   */
  app.get("/api/scim/v2/ServiceProviderConfig", (_req: Request, res: Response) => {
    res.json({
      schemas: ["urn:ietf:params:scim:schemas:core:2.0:ServiceProviderConfig"],
      documentationUri: "https://theraicenter.org/docs/scim",
      patch: { supported: true },
      bulk: { supported: false, maxOperations: 0, maxPayloadSize: 0 },
      filter: { supported: true, maxResults: 200 },
      changePassword: { supported: false },
      sort: { supported: false },
      etag: { supported: false },
      authenticationSchemes: [
        {
          type: "oauthbearertoken",
          name: "OAuth Bearer Token",
          description: "Authentication scheme using the OAuth Bearer Token standard",
          specUri: "http://www.rfc-editor.org/info/rfc6750",
          primary: true,
        },
      ],
      meta: {
        resourceType: "ServiceProviderConfig",
        location: "/api/scim/v2/ServiceProviderConfig",
      },
    });
  });

  console.log("[SCIM] SCIM 2.0 provisioning endpoints registered at /api/scim/v2/*");
}
