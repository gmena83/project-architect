import { createBrowserClient } from "@supabase/ssr";
import { env } from "@/lib/config/env";

/**
 * Client-Side Supabase Client for Next.js App Router
 * Per GOVERNANCE.md: HTTP-only cookies only (NO localStorage)
 * For use in Client Components only
 */

export function createClientSupabaseClient() {
  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
