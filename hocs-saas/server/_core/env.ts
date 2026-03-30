export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  // Community anonymisation salt — falls back to JWT_SECRET so no new secret is required.
  // The salt is used to derive one-way author tokens: SHA-256(userId + salt).
  // Never stored or logged; only used server-side at token derivation time.
  communitySalt: process.env.COMMUNITY_SALT ?? process.env.JWT_SECRET ?? "hocs-community-salt",
};
