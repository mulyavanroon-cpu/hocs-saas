/**
 * HOCS Brand Assets — local paths served from /logos/
 *
 * Logo selection guide:
 *
 * DARK BACKGROUNDS (navy #0F2B3C, dark headers, dark cards):
 *   - Wordmark: hocsWordmarkTransparentDark  (wordmark + white text, transparent bg)
 *   - Icon only: hocsMarkDark               (mark only, dark bg)
 *
 * LIGHT / WHITE BACKGROUNDS (cards, emails, PDFs, light pages):
 *   - Wordmark: hocsWordmarkTransparentLight (wordmark + dark text, transparent bg)
 *   - Stacked:  hocsStackedLight            (stacked layout, light bg)
 *   - Icon only: hocsMarkLight              (mark only, light bg)
 *
 * FAVICON / APP ICON:
 *   - favicon — TRAC_Favicon.svg
 */

const L = "/logos";

// ── HOCS Wordmarks ────────────────────────────────────────────────────────────

/** Dark backgrounds: transparent bg, white text */
export const hocsWordmarkTransparentDark = `${L}/hocs_wordmark_transparent_dark.svg`;

/** Light/white backgrounds: transparent bg, dark text */
export const hocsWordmarkTransparentLight = `${L}/hocs_wordmark_transparent_light.svg`;

/** Full wordmark — dark version */
export const hocsWordmarkDark = `${L}/hocs_wordmark_dark.svg`;

/** Full wordmark — light version */
export const hocsWordmarkLight = `${L}/hocs_wordmark_light.svg`;

// ── HOCS Stacked ──────────────────────────────────────────────────────────────

export const hocsStackedDark = `${L}/hocs_stacked_dark.svg`;
export const hocsStackedLight = `${L}/hocs_stacked_light.svg`;

// ── HOCS Mark (icon only) ─────────────────────────────────────────────────────

export const hocsMark = `${L}/hocs_mark.svg`;
export const hocsMarkDark = `${L}/hocs_mark_dark.svg`;
export const hocsMarkLight = `${L}/hocs_mark_light.svg`;

// ── TRAC logos ────────────────────────────────────────────────────────────────

export const tracHorizontalDark = `${L}/TRAC_Horizontal_Dark.svg`;
export const tracHorizontalLight = `${L}/TRAC_Horizontal_Light.svg`;
export const tracHorizontalTransparent = `${L}/TRAC_Horizontal_Transparent.svg`;
export const tracPrimaryDark = `${L}/TRAC_Primary_Dark.svg`;
export const tracPrimaryLight = `${L}/TRAC_Primary_Light.svg`;
export const tracIconDark = `${L}/TRAC_Icon_Dark.svg`;
export const tracIconLight = `${L}/TRAC_Icon_Light.svg`;

// ── Ethica Group ─────────────────────────────────────────────────────────────

export const ethicaGroup = `${L}/Ethica_Group.png`;

// ── Legacy aliases for backward compat with renamed hocs* exports ─────────────
export const hocsLogoDark = hocsWordmarkTransparentDark;
export const hocsLogoLight = hocsWordmarkTransparentLight;
export const hocsLogoPdf = hocsWordmarkTransparentLight;
