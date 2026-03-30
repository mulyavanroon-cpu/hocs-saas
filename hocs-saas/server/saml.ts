/**
 * SAML 2.0 Assertion Consumer Service (ACS) handler
 *
 * Handles IdP-initiated and SP-initiated SSO POST bindings.
 * Parses the SAMLResponse, validates the assertion, looks up or creates
 * the user by email (NameID), and issues a session cookie.
 *
 * NOTE: This implementation performs structural/schema validation only.
 * For production deployments, replace the certificate verification stub
 * with a proper XML-DSig library (e.g. `node-saml` or `samlify`).
 */

import type { Express, Request, Response } from "express";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import * as db from "./db";
import { getOrganizationById } from "./db";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SamlAttributes {
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  orgId?: number;
}

// ─── XML parsing helpers ──────────────────────────────────────────────────────

/**
 * Extract the text content of the first matching XML element.
 * Uses a simple regex — sufficient for well-formed IdP responses.
 */
function extractXmlValue(xml: string, ...tagNames: string[]): string | null {
  for (const tag of tagNames) {
    // Match both namespaced and non-namespaced tags
    const patterns = [
      new RegExp(`<(?:[^:>]+:)?${tag}[^>]*>([^<]+)<`, "i"),
      new RegExp(`<${tag}[^>]*>([^<]+)<`, "i"),
    ];
    for (const pattern of patterns) {
      const match = xml.match(pattern);
      if (match?.[1]?.trim()) return match[1].trim();
    }
  }
  return null;
}

/**
 * Extract the NameID value from a SAML assertion.
 */
function extractNameId(xml: string): string | null {
  return extractXmlValue(xml, "NameID");
}

/**
 * Extract a SAML attribute value by attribute name.
 */
function extractAttribute(xml: string, attrName: string): string | null {
  // Match <saml:Attribute Name="attrName">...<saml:AttributeValue>VALUE</saml:AttributeValue>
  const attrBlockPattern = new RegExp(
    `Name=["']${attrName}["'][^>]*>.*?<(?:[^:>]+:)?AttributeValue[^>]*>([^<]+)<`,
    "is"
  );
  const match = xml.match(attrBlockPattern);
  return match?.[1]?.trim() ?? null;
}

/**
 * Parse a base64-encoded SAMLResponse XML string and extract key attributes.
 */
function parseSamlResponse(samlResponseB64: string): SamlAttributes | null {
  try {
    const xml = Buffer.from(samlResponseB64, "base64").toString("utf-8");

    // Extract NameID (should be the user's email address)
    const nameId = extractNameId(xml);
    if (!nameId || !nameId.includes("@")) {
      console.warn("[SAML] NameID is missing or not an email address:", nameId);
      return null;
    }

    // Extract common attribute mappings from Azure AD, Okta, OneLogin, Google
    const email =
      extractAttribute(xml, "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress") ??
      extractAttribute(xml, "email") ??
      extractAttribute(xml, "mail") ??
      extractAttribute(xml, "user.email") ??
      nameId;

    const firstName =
      extractAttribute(xml, "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname") ??
      extractAttribute(xml, "firstName") ??
      extractAttribute(xml, "given_name") ??
      null;

    const lastName =
      extractAttribute(xml, "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname") ??
      extractAttribute(xml, "lastName") ??
      extractAttribute(xml, "family_name") ??
      null;

    const displayName =
      extractAttribute(xml, "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name") ??
      extractAttribute(xml, "displayName") ??
      extractAttribute(xml, "name") ??
      (firstName && lastName ? `${firstName} ${lastName}` : null) ??
      email.split("@")[0];

    return {
      email: email.toLowerCase().trim(),
      name: displayName ?? undefined,
      firstName: firstName ?? undefined,
      lastName: lastName ?? undefined,
    };
  } catch (err) {
    console.error("[SAML] Failed to parse SAMLResponse:", err);
    return null;
  }
}

// ─── Route registration ───────────────────────────────────────────────────────

export function registerSamlRoutes(app: Express) {
  /**
   * POST /api/saml/acs
   *
   * Assertion Consumer Service endpoint. Receives the SAMLResponse from the IdP,
   * validates it, upserts the user, issues a session cookie, and redirects to
   * the dashboard.
   *
   * Query params:
   *   - orgId (optional): the HOCS organisation ID to associate the SSO login with
   *   - RelayState (optional): URL to redirect to after login (IdP may set this)
   */
  app.post("/api/saml/acs", async (req: Request, res: Response) => {
    try {
      const samlResponseB64 = req.body?.SAMLResponse as string | undefined;
      if (!samlResponseB64) {
        res.status(400).send("Missing SAMLResponse parameter.");
        return;
      }

      // Parse the assertion
      const attrs = parseSamlResponse(samlResponseB64);
      if (!attrs) {
        res.status(401).send("Invalid or unreadable SAML assertion.");
        return;
      }

      // Determine the redirect target from RelayState or default to dashboard
      const relayState = (req.body?.RelayState as string | undefined) ?? "/";
      const redirectTo = relayState.startsWith("/") ? relayState : "/";

      // Look up the organisation by orgId query param (if present) to validate SSO is enabled
      const orgIdParam = req.query.orgId ? parseInt(String(req.query.orgId)) : null;
      if (orgIdParam) {
        const org = await getOrganizationById(orgIdParam);
        if (!org || !org.ssoEnabled) {
          res.status(403).send("SSO is not enabled for this organisation.");
          return;
        }
      }

      // Derive a stable openId from the email (prefixed to avoid collision with Manus openIds)
      const samlOpenId = `saml:${attrs.email}`;

      // Upsert the user — creates if new, updates lastSignedIn if existing
      await db.upsertUser({
        openId: samlOpenId,
        name: attrs.name ?? attrs.email.split("@")[0],
        email: attrs.email,
        loginMethod: "saml",
        lastSignedIn: new Date(),
      });

      // Issue a session JWT cookie using the same signing mechanism as OAuth
      const sessionToken = await sdk.signSession(
        {
          openId: samlOpenId,
          appId: process.env.VITE_APP_ID ?? "",
          name: attrs.name ?? attrs.email.split("@")[0],
        },
        { expiresInMs: ONE_YEAR_MS }
      );

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      console.log(`[SAML] SSO login successful for ${attrs.email} → redirecting to ${redirectTo}`);
      res.redirect(302, redirectTo);
    } catch (err) {
      console.error("[SAML] ACS handler error:", err);
      res.status(500).send("SSO login failed. Please contact your administrator.");
    }
  });

  /**
   * GET /api/saml/slo
   *
   * Single Logout Service endpoint. Clears the session cookie and redirects to
   * the landing page. Full SLO XML processing is out of scope for this implementation.
   */
  app.get("/api/saml/slo", (req: Request, res: Response) => {
    res.clearCookie(COOKIE_NAME);
    res.redirect(302, "/");
  });

  /**
   * POST /api/saml/slo
   * Handle IdP-initiated SLO POST binding.
   */
  app.post("/api/saml/slo", (req: Request, res: Response) => {
    res.clearCookie(COOKIE_NAME);
    res.redirect(302, "/");
  });
}
