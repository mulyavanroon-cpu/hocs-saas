/**
 * TRAC / HOCS Brand Constants
 * Colors extracted from official SVG source files.
 * Local paths for all logo assets (served from /logos/).
 *
 * ── HOCS Logo Selection Guide ─────────────────────────────────────────────────
 *
 * DARK BACKGROUNDS (navy #0F2B3C, dark headers, dark sidebars):
 *   Wordmark → hocsWordmarkTransparentDark   (wordmark + white text, transparent bg)
 *   Icon only → hocsMarkDark                (mark only, transparent bg)
 *
 * LIGHT / WHITE BACKGROUNDS (cards, emails, PDFs, public pages):
 *   Wordmark → hocsWordmarkTransparentLight  (wordmark + dark text, transparent bg)
 *   Stacked   → hocsStackedLight             (stacked layout, light bg)
 *   Icon only → hocsMarkLight                (mark only, light bg)
 *
 * FAVICON / BROWSER TAB:
 *   TRAC_Favicon.svg
 *
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const BRAND_COLORS = {
  navyDark: "#0F2B3C",
  navyMid: "#122840",
  teal35: "#1A7A6D",
  teal55: "#1A7A6D",
  teal80: "#1A7A6D",
  tealFull: "#1A7A6D",
  coral: "#E8734A",
  textLight: "#F7F8FA",
  textMuted: "#7A8B99",
  textSubtle: "#4A6070",
  lightBg: "#F4F6F8",
  lightCard: "#FFFFFF",
  lightBorder: "#DDE4EA",
} as const;

const L = "/logos";

export const BRAND_ASSETS = {
  hocsWordmarkTransparentDark: `${L}/hocs_wordmark_transparent_dark.svg`,
  hocsWordmarkTransparentLight: `${L}/hocs_wordmark_transparent_light.svg`,
  hocsWordmarkDark: `${L}/hocs_wordmark_dark.svg`,
  hocsWordmarkLight: `${L}/hocs_wordmark_light.svg`,
  hocsStackedDark: `${L}/hocs_stacked_dark.svg`,
  hocsStackedLight: `${L}/hocs_stacked_light.svg`,
  hocsMark: `${L}/hocs_mark.svg`,
  hocsMarkDark: `${L}/hocs_mark_dark.svg`,
  hocsMarkLight: `${L}/hocs_mark_light.svg`,

  // Legacy aliases for code compatibility
  hocsLogoDark: `${L}/hocs_wordmark_transparent_dark.svg`,
  hocsLogoLight: `${L}/hocs_wordmark_transparent_light.svg`,
  hocsLogoPdf: `${L}/hocs_wordmark_transparent_light.svg`,

  // TRAC logos
  tracLogoDark: `${L}/TRAC_Primary_Dark.svg`,
  tracLogoLight: `${L}/TRAC_Primary_Light.svg`,
  tracLogoTransparent: `${L}/TRAC_Primary_Transparent.svg`,
  tracHorizontalDark: `${L}/TRAC_Horizontal_Dark.svg`,
  tracHorizontalLight: `${L}/TRAC_Horizontal_Light.svg`,
  tracHorizontalTransparent: `${L}/TRAC_Horizontal_Transparent.svg`,
  tracIconDark: `${L}/TRAC_Icon_Dark.svg`,
  tracIconLight: `${L}/TRAC_Icon_Light.svg`,

  // Ethica Group
  ethicaGroup: `${L}/Ethica_Group.png`,

  // Favicon
  favicon: `${L}/TRAC_Favicon.svg`,
} as const;

export const BRAND_COPY = {
  tracName: "The Responsible AI Center",
  tracTagline: "People govern AI. We make sure they can.",
  tracUrl: "theraicenter.org",
  tracEmail: "info@theraicenter.org",

  hocsName: "HOCS",
  hocsFullName: "Human Oversight Capacity System",
  hocsTagline: "People govern AI. We make sure they can.",
  hocsSubtitle: "HUMAN OVERSIGHT CAPACITY SYSTEM",
} as const;
