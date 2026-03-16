import { validateBrandVoice, BANNED_WORDS } from "@/lib/brand/lexicon";

/**
 * Brand Lexicon Tests
 * Per TESTING.md §3: Verify brand voice enforcement
 * Per BRAND_VOICE.md §3: All banned words detected
 */

describe("BANNED_WORDS", () => {
  it("contains hype words", () => {
    expect(BANNED_WORDS).toContain("revolutionary");
    expect(BANNED_WORDS).toContain("disruptive");
    expect(BANNED_WORDS).toContain("game-changer");
    expect(BANNED_WORDS).toContain("synergy");
  });

  it("contains manufactured urgency phrases", () => {
    expect(BANNED_WORDS).toContain("last chance");
    expect(BANNED_WORDS).toContain("act now");
    expect(BANNED_WORDS).toContain("limited time");
  });

  it("contains corporate jargon", () => {
    expect(BANNED_WORDS).toContain("leveraging");
    expect(BANNED_WORDS).toContain("core competencies");
    expect(BANNED_WORDS).toContain("paradigm shift");
  });
});

describe("validateBrandVoice", () => {
  it("returns empty array for clean text", () => {
    const violations = validateBrandVoice(
      "Build something real. The Grid rewards motion."
    );
    expect(violations).toEqual([]);
  });

  it("detects banned hype words", () => {
    const violations = validateBrandVoice(
      "This revolutionary product is a game-changer"
    );
    expect(violations.length).toBeGreaterThanOrEqual(2);
    expect(violations.some(v => v.includes("revolutionary"))).toBe(true);
    expect(violations.some(v => v.includes("game-changer"))).toBe(true);
  });

  it("detects corporate jargon", () => {
    const violations = validateBrandVoice(
      "We are leveraging core competencies to drive a paradigm shift"
    );
    expect(violations.some(v => v.includes("leveraging"))).toBe(true);
    expect(violations.some(v => v.includes("core competencies"))).toBe(true);
    expect(violations.some(v => v.includes("paradigm shift"))).toBe(true);
  });

  it("detects manufactured urgency", () => {
    const violations = validateBrandVoice(
      "Act now! Limited time offer — last chance to buy!"
    );
    expect(violations.length).toBeGreaterThanOrEqual(2);
  });

  it("is case-insensitive", () => {
    const violations = validateBrandVoice("This is REVOLUTIONARY and DISRUPTIVE");
    expect(violations.length).toBeGreaterThanOrEqual(2);
  });

  it("detects Spanish banned words", () => {
    const violations = validateBrandVoice(
      "Este producto revolucionario va a crear una sinergia increíble"
    );
    expect(violations.some(v => v.includes("revolucionario"))).toBe(true);
    expect(violations.some(v => v.includes("sinergia"))).toBe(true);
  });

  it("does not create false positives on partial matches", () => {
    // "lever" should not trigger "leveraging"
    const violations = validateBrandVoice(
      "Pull the lever to open the gate"
    );
    expect(violations).not.toContain("leveraging");
  });

  it("returns empty array for empty string", () => {
    expect(validateBrandVoice("")).toEqual([]);
  });

  it("handles all approved vocabulary without violations", () => {
    const approvedText =
      "Build your vision on the Grid. Ship it. The code abides. " +
      "Describe the problem and the Grid will construct the solution. " +
      "Todo grid master empezó con pantalla en blanco.";
    expect(validateBrandVoice(approvedText)).toEqual([]);
  });
});
