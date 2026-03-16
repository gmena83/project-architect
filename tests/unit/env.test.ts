/**
 * Environment Variable Validation Tests
 * Per TESTING.md §3: Test env vars fail validation if missing or malformed
 *
 * Note: We test the validation schema directly, NOT the actual env.ts module
 * (which reads from process.env at import time). We re-create the schema here
 * to avoid side effects.
 */

import { z } from "zod";

// Re-create the validation schema matching lib/config/env.ts
const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  ANTHROPIC_API_KEY: z.string().startsWith("sk-ant-"),
  GOOGLE_AI_API_KEY: z.string().min(1),
  PERPLEXITY_API_KEY: z.string().min(1),
  FIREBASE_PROJECT_ID: z.string().min(1),
  FIREBASE_CLIENT_EMAIL: z.string().email(),
  FIREBASE_PRIVATE_KEY: z.string().min(1),
  FIREBASE_STORAGE_BUCKET: z.string().min(1),
});

const VALID_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test",
  SUPABASE_SERVICE_ROLE_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.service",
  ANTHROPIC_API_KEY: "sk-ant-api03-test-key-1234",
  GOOGLE_AI_API_KEY: "AIzaSyTestKey1234",
  PERPLEXITY_API_KEY: "pplx-test-key-1234",
  FIREBASE_PROJECT_ID: "test-project-123",
  FIREBASE_CLIENT_EMAIL: "firebase-adminsdk@test.iam.gserviceaccount.com",
  FIREBASE_PRIVATE_KEY: "-----BEGIN RSA PRIVATE KEY-----\ntest\n-----END RSA PRIVATE KEY-----",
  FIREBASE_STORAGE_BUCKET: "test-project-123.appspot.com",
};

describe("Environment variable validation", () => {
  it("accepts valid environment variables", () => {
    const result = envSchema.safeParse(VALID_ENV);
    expect(result.success).toBe(true);
  });

  it("rejects missing required variables", () => {
    const result = envSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("rejects malformed Supabase URL", () => {
    const result = envSchema.safeParse({
      ...VALID_ENV,
      NEXT_PUBLIC_SUPABASE_URL: "not-a-url",
    });
    expect(result.success).toBe(false);
  });

  it("rejects Anthropic key without sk-ant- prefix", () => {
    const result = envSchema.safeParse({
      ...VALID_ENV,
      ANTHROPIC_API_KEY: "invalid-key-format",
    });
    expect(result.success).toBe(false);
  });

  it("rejects malformed Firebase client email", () => {
    const result = envSchema.safeParse({
      ...VALID_ENV,
      FIREBASE_CLIENT_EMAIL: "not-an-email",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty string for required fields", () => {
    const result = envSchema.safeParse({
      ...VALID_ENV,
      GOOGLE_AI_API_KEY: "",
    });
    expect(result.success).toBe(false);
  });

  it("validates each field independently", () => {
    const keys = Object.keys(VALID_ENV);
    for (const key of keys) {
      const partial = { ...VALID_ENV };
      delete (partial as Record<string, unknown>)[key];
      const result = envSchema.safeParse(partial);
      expect(result.success).toBe(false);
    }
  });
});
