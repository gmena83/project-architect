/**
 * Brand Voice Lexicon Enforcement
 * Per SKILLS.md: "The canonical banned list source must reside in src/lib/brand/lexicon.ts"
 * Per BRAND_VOICE.md: Tech Zen / Flynn.dude persona guidelines
 */

/**
 * Banned vocabulary that violates the "Tech Zen" brand voice
 * These words trigger hype, FOMO, or aggressive sales tactics
 */
export const BANNED_WORDS = [
  // Hype Words
  "revolutionary",
  "revolucionario",
  "disruptive",
  "disruptivo",
  "game-changer",
  "game changer",
  "synergy",
  "sinergia",
  "magic",
  "magical",
  "mágico",
  "groundbreaking",

  // Manufactured Urgency
  "última oportunidad",
  "last chance",
  "act now",
  "actúa ya",
  "hurry",
  "rápido",
  "limited time",
  "tiempo limitado",
  "only 3 left",
  "solo quedan",

  // Corporate Jargon
  "leveraging",
  "leverage",
  "core competencies",
  "competencias clave",
  "optimizing synergies",
  "optimizando sinergias",
  "paradigm shift",
  "cambio de paradigma",

  // Condescension
  "es muy fácil",
  "it's so easy",
  "simply",
  "simplemente",
  "obviously",
  "obvio",
  "just do this",
  "solo haz esto",
] as const;

/**
 * Forbidden UI/Copy patterns
 */
export const BANNED_PATTERNS = {
  allCapsEmphasis: /\b[A-Z]{4,}\b/, // ALL CAPS for emphasis (except Orbitron headings/CTAs)
  excessiveExclamation: /!{2,}/, // Multiple exclamation points
  pricingTiers: /\$\d+\s*(\/mo|per month|tier|plan)/i, // Pricing references
  countdownTimers: /(countdown|timer|expires in)/i,
  artificialScarcity: /(only \d+ left|limited (stock|supply))/i,
} as const;

/**
 * Approved vocabulary aligned with Tech Zen persona
 */
export const APPROVED_WORDS = {
  // Core Metaphors
  grid: ["The Grid", "El Grid"],
  build: ["build", "construir", "ship", "lanzar"],
  describe: ["describe", "describir"],
  abides: ["abides", "permanece"],

  // Tone
  calm: ["calm", "tranquilo", "zen", "peaceful"],
  pragmatic: ["pragmatic", "pragmático", "focused", "enfocado"],

  // Actions
  actions: ["build", "ship", "describe", "design", "create"],
} as const;

/**
 * Validates text against banned vocabulary
 * Returns array of violations found
 */
export function validateBrandVoice(text: string): string[] {
  const violations: string[] = [];
  const lowerText = text.toLowerCase();

  // Check banned words
  for (const word of BANNED_WORDS) {
    if (lowerText.includes(word.toLowerCase())) {
      violations.push(`Banned word: "${word}"`);
    }
  }

  // Check banned patterns
  if (BANNED_PATTERNS.allCapsEmphasis.test(text)) {
    violations.push("ALL CAPS used for emphasis (only allowed in Orbitron headings/CTAs)");
  }

  if (BANNED_PATTERNS.excessiveExclamation.test(text)) {
    violations.push("Excessive exclamation points (!!)");
  }

  if (BANNED_PATTERNS.pricingTiers.test(text)) {
    violations.push("Pricing tier reference (violates single-player internal tool mandate)");
  }

  if (BANNED_PATTERNS.countdownTimers.test(text)) {
    violations.push("Countdown timer / urgency language");
  }

  if (BANNED_PATTERNS.artificialScarcity.test(text)) {
    violations.push("Artificial scarcity language");
  }

  return violations;
}

/**
 * Brand color palette (HEX codes)
 * Per UI.md strict color constraints
 */
export const BRAND_COLORS = {
  // Base & Background (70% Usage)
  voidBlack: "#020408",
  gridDark: "#040C14",

  // Primary & Tech Accents (20% Usage)
  flynnCyan: "#00C8FF",
  gridBlue: "#0080AA",
  circuit: "rgba(0, 200, 255, 0.16)",

  // Secondary & Wisdom Accents (10% Usage)
  dudeAmber: "#C8892A",
  dudeGold: "#E8C547",

  // Text & Feedback
  whiteBeam: "#E8F4FF",
  mutedText: "#8AACB8",
  codeGreen: "#3DFF8F",

  // Forbidden Colors
  forbidden: {
    purple: "#800080",
    violet: "#8F00FF",
    note: "Purple and violet gradients are strictly prohibited per CONSTRAINTS.md",
  },
} as const;

/**
 * Brand typography mapping
 * Per UI.md font family rules
 */
export const BRAND_FONTS = {
  display: "Orbitron", // Headings, CTAs (ALWAYS ALL CAPS)
  serif: "Fraunces", // Quotes, Pearls (Italic)
  mono: "JetBrains Mono", // Body, Code, UI Labels
} as const;
