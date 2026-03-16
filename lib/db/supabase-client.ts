import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/config/env";

/**
 * Supabase Client (Client-Side)
 * For use in React components and client-side operations
 * Uses anon key with RLS enforcement
 */
export const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);

/**
 * Supabase Admin Client (Server-Side Only)
 * For server actions and API routes requiring service role access
 * NEVER expose this to the client
 */
export const supabaseAdmin = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

/**
 * Database Type Definitions
 * Per DATA_MODEL.md schema
 */
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          created_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          client_name: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          client_name?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          client_name?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      business_ideas: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          problem_statement: string | null;
          target_audience: string | null;
          voice_note_url: string | null;
          business_plan_url: string | null;
          claude_consolidation_md: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          problem_statement?: string | null;
          target_audience?: string | null;
          voice_note_url?: string | null;
          business_plan_url?: string | null;
          claude_consolidation_md?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          problem_statement?: string | null;
          target_audience?: string | null;
          voice_note_url?: string | null;
          business_plan_url?: string | null;
          claude_consolidation_md?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      // Add remaining table types as needed
    };
  };
};
