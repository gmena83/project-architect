/**
 * Pearl of Wisdom — Flynn.dude Philosophical Quote
 * Per UI.md §5: border-l-2 border-amber, Fraunces Italic, Dude Amber text
 * Per BRAND_VOICE.md §5: Max 12 words, spoken not written
 */

const PEARLS = [
  "Ship ugly. Refine later. The Grid rewards motion.",
  "That's just, like, your prompt, man.",
  "The hustle really ties the whole operation together.",
  "The Grid doesn't rush. Neither should you.",
  "Describe the vision. The Grid pours the concrete.",
  "The code abides. It just needs a moment.",
  "Every Grid master started with a blank screen.",
  "Architecture is philosophy made visible.",
];

export function PearlOfWisdom({
  quote,
  className,
}: {
  quote?: string;
  className?: string;
}) {
  const wisdom =
    quote || PEARLS[Math.floor(Math.random() * PEARLS.length)];

  return (
    <blockquote
      className={`border-l-2 border-amber pl-4 py-1 my-6 ${className || ""}`}
    >
      <p className="text-pearl font-serif italic">
        &ldquo;{wisdom}&rdquo;
      </p>
    </blockquote>
  );
}
