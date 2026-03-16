"use server";

import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/auth/supabase-server";
import { z } from "zod";

/**
 * Authentication Server Actions
 * Per GOVERNANCE.md: Magic Link & Email/Password ONLY (NO OAuth)
 * Per SKILLS.md: Server-side only, strict Zod validation
 */

// Validation schemas
const emailSchema = z.object({
  email: z.string().email("Valid email is required"),
});

const signUpSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be less than 72 characters"),
});

const signInSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

/**
 * Send Magic Link to user's email
 */
export async function sendMagicLink(formData: FormData) {
  const rawData = {
    email: formData.get("email"),
  };

  // Validate input
  const parsed = emailSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0].message,
    };
  }

  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback`,
    },
  });

  if (error) {
    return {
      error: error.message,
    };
  }

  return {
    success: true,
    message: "Check your email for the magic link.",
  };
}

/**
 * Sign up with Email & Password
 * Per GOVERNANCE.md: Single-player tool, strictly locked down to owner
 */
export async function signUp(formData: FormData) {
  const rawData = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  // Validate input
  const parsed = signUpSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0].message,
    };
  }

  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback`,
    },
  });

  if (error) {
    return {
      error: error.message,
    };
  }

  return {
    success: true,
    message: "Check your email to confirm your account.",
  };
}

/**
 * Sign in with Email & Password
 */
export async function signIn(formData: FormData) {
  const rawData = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  // Validate input
  const parsed = signInSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0].message,
    };
  }

  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      error: error.message,
    };
  }

  // Redirect to dashboard on success
  redirect("/dashboard");
}

/**
 * Sign out current user
 */
export async function signOut() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/");
}
