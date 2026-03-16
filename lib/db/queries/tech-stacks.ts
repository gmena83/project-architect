import { createServerSupabaseClient } from "@/lib/auth/supabase-server";

/**
 * Tech Stacks Database Queries
 * Per DATA_MODEL.md: 1:1 relationship with projects
 * Per USER_FLOWS.md Flow 3: Architecture & Integration Selection
 */

export interface TechStack {
  id: string;
  project_id: string;
  user_id: string;
  frontend: string | null;
  backend: string | null;
  database: string | null;
  hosting: string | null;
  timeline_scope: string | null;
  privacy_requirements: string | null;
  is_ai_recommended: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Get tech stack by project ID (1:1 relationship)
 */
export async function getTechStack(
  projectId: string
): Promise<TechStack | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("tech_stacks")
    .select("*")
    .eq("project_id", projectId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to fetch tech stack: ${error.message}`);
  }

  return data;
}

/**
 * Upsert tech stack
 * Per DATA_MODEL.md: project_id has UNIQUE constraint
 */
export async function upsertTechStack(
  userId: string,
  projectId: string,
  data: {
    frontend?: string | null;
    backend?: string | null;
    database?: string | null;
    hosting?: string | null;
    timeline_scope?: string | null;
    privacy_requirements?: string | null;
    is_ai_recommended?: boolean;
  }
): Promise<TechStack> {
  const supabase = await createServerSupabaseClient();

  const { data: result, error } = await supabase
    .from("tech_stacks")
    .upsert(
      {
        user_id: userId,
        project_id: projectId,
        ...data,
      },
      { onConflict: "project_id" }
    )
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to upsert tech stack: ${error.message}`);
  }

  return result;
}
