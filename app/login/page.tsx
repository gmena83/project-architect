"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { sendMagicLink, signIn, signUp } from "@/app/actions/auth";
import { GridButton } from "@/app/components/ui/GridButton";
import { ZenInput } from "@/app/components/ui/ZenInput";
import { PearlOfWisdom } from "@/app/components/ui/PearlOfWisdom";

/**
 * Login Page — Flynn.dude / Tech Zen
 * Per UI.md: Grid background, glassmorphism card, Orbitron headers
 * Per GOVERNANCE.md: Magic Link & Email/Password ONLY (NO OAuth)
 */

type AuthMode = "signin" | "signup" | "magic";

const MODE_LABELS: Record<AuthMode, string> = {
  signin: "SIGN IN",
  signup: "CREATE ACCOUNT",
  magic: "MAGIC LINK",
};

const MODE_CTA: Record<AuthMode, string> = {
  signin: "ENTER THE GRID",
  signup: "JOIN THE GRID",
  magic: "SEND LINK",
};

const MODE_LOADING: Record<AuthMode, string> = {
  signin: "THE GRID IS VERIFYING...",
  signup: "BUILDING YOUR PROFILE...",
  magic: "THE GRID IS SENDING...",
};

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      let result;

      if (mode === "magic") {
        result = await sendMagicLink(formData);
      } else if (mode === "signup") {
        result = await signUp(formData);
      } else {
        result = await signIn(formData);
      }

      if (result?.error) {
        setError(result.error);
      } else if ("message" in result && result.message) {
        setMessage(result.message);
      }
    } catch {
      setError("The Grid encountered something unexpected. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-grid px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="glass border-circuit rounded-lg p-8">
          {/* Header */}
          <h1 className="heading-hero text-2xl mb-1">
            <span className="text-flynn">PROJECT</span> ARCHITECT
          </h1>
          <p className="text-muted text-body font-mono mb-8">
            Welcome to the Grid. Describe the problem, we build the solution.
          </p>

          {/* Mode Selector */}
          <div className="flex gap-1 mb-6 bg-void rounded-md p-1">
            {(["signin", "signup", "magic"] as AuthMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError(null);
                  setMessage(null);
                }}
                className={`flex-1 py-2 px-2 rounded text-label uppercase font-display font-bold transition-all duration-200 ${
                  mode === m
                    ? "bg-flynn/10 text-flynn border border-flynn/30"
                    : "text-muted hover:text-beam border border-transparent"
                }`}
              >
                {MODE_LABELS[m]}
              </button>
            ))}
          </div>

          {/* Messages */}
          {message && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mb-4 p-3 border border-code-green/30 bg-code-green/5 rounded-md"
            >
              <p className="text-code-green text-body font-mono">{message}</p>
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mb-4 p-3 border border-red-500/30 bg-red-500/5 rounded-md"
            >
              <p className="text-red-400 text-body font-mono">{error}</p>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <ZenInput
              label="EMAIL"
              name="email"
              type="email"
              required
              placeholder="your-email@example.com"
            />

            {mode !== "magic" && (
              <ZenInput
                label="PASSWORD"
                name="password"
                type="password"
                required
                placeholder="••••••••"
              />
            )}

            <GridButton
              type="submit"
              loading={loading}
              loadingText={MODE_LOADING[mode]}
              className="w-full"
            >
              {MODE_CTA[mode]}
            </GridButton>
          </form>

          {/* Pearl */}
          <PearlOfWisdom
            quote="The Grid doesn't rush. Neither should you."
            className="mt-6"
          />

          <p className="mt-4 text-center text-label text-muted/60">
            Email & Password or Magic Link only · OAuth disabled per governance
          </p>
        </div>
      </motion.div>
    </div>
  );
}
