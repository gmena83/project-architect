"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { clsx } from "clsx";

/**
 * GridButton — Flynn.dude CTA Component
 * Per UI.md §5: Orbitron 700, ALL CAPS, Framer Motion hover glow + scale
 * Per BRAND_VOICE.md §4: Active verbs, invitational
 */

type ButtonVariant = "primary" | "secondary" | "danger" | "success";

interface GridButtonProps extends Omit<HTMLMotionProps<"button">, "ref"> {
  variant?: ButtonVariant;
  loading?: boolean;
  loadingText?: string;
  children: React.ReactNode;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-flynn text-void hover:shadow-glow",
  secondary:
    "bg-transparent border border-flynn/40 text-flynn hover:border-flynn hover:shadow-glow-sm",
  danger:
    "bg-transparent border border-red-500/40 text-red-400 hover:border-red-500 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)]",
  success:
    "bg-transparent border border-code-green/40 text-code-green hover:border-code-green hover:shadow-[0_0_15px_rgba(61,255,143,0.3)]",
};

export function GridButton({
  variant = "primary",
  loading = false,
  loadingText = "THE GRID IS PROCESSING...",
  children,
  className,
  disabled,
  ...props
}: GridButtonProps) {
  return (
    <motion.button
      whileHover={!disabled && !loading ? { scale: 1.03 } : undefined}
      whileTap={!disabled && !loading ? { scale: 0.98 } : undefined}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={clsx(
        // Base: Orbitron, ALL CAPS, rounded
        "font-display font-bold text-xs uppercase tracking-wider",
        "px-5 py-2.5 rounded-md",
        "transition-all duration-200",
        "disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100",
        variants[variant],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? loadingText : children}
    </motion.button>
  );
}
