import { z } from "zod";

/**
 * Environment Variable Validation Schema
 * Validates all required environment variables at application startup
 * Per TECH_STACK.md and SKILLS.md requirements
 */

const envSchema = z.object({
  // Supabase Configuration
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().min(1, "Supabase URL is required"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, "Supabase Anon Key is required"),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, "Supabase Service Role Key is required"),

  // Firebase Configuration
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().min(1, "Firebase API Key is required"),
  FIREBASE_PROJECT_ID: z.string().min(1, "Firebase Project ID is required"),
  FIREBASE_STORAGE_BUCKET: z.string().min(1, "Firebase Storage Bucket is required"),
  FIREBASE_CLIENT_EMAIL: z.string().email("Valid Firebase Client Email is required"),
  FIREBASE_PRIVATE_KEY: z.string().min(1, "Firebase Private Key is required"),

  // AI API Keys
  ANTHROPIC_API_KEY: z.string().min(1, "Anthropic API Key is required"),
  GEMINI_API_KEY: z.string().min(1, "Gemini API Key is required"),
  PERPLEXITY_API_KEY: z.string().min(1, "Perplexity API Key is required"),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Validates environment variables at runtime
 * Skips validation during build if no env vars are set
 */
export function validateEnv(): Env {
  // Skip validation during build if env vars aren't populated
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.warn("⚠️  Environment variables not set - skipping validation (build mode)");
    return {} as Env;
  }

  const parsed = envSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
    FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET,
    FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL,
    FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY,
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    PERPLEXITY_API_KEY: process.env.PERPLEXITY_API_KEY,
  });

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const missingVars = Object.entries(fieldErrors)
      .map(([key, msgs]) => `  - ${key}: ${(msgs as string[]).join(", ")}`)
      .join("\n");
    console.error("❌ Environment validation failed:\n" + missingVars);
    throw new Error(
      `Invalid environment variables:\n${missingVars}`
    );
  }

  return parsed.data;
}

/**
 * Validated environment variables
 * Safe to use across the application
 */
export const env = validateEnv();
