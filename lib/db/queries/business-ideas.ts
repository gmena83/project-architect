import { createServerSupabaseClient } from "@/lib/auth/supabase-server";

/**
 * Business Ideas Database Queries
 * Per DATA_MODEL.md: 1:1 relationship with projects
 * Per USER_FLOWS.md Flow 1: Idea Ingestion & Research
 */

export interface BusinessIdea {
  id: string;
  project_id: string;
  user_id: string;
  problem_statement: string | null;
  target_audience: string | null;
  proposed_solution: string | null;
  key_differentiator: string | null;
  description_example: string | null;
  voice_note_url: string | null;
  business_plan_url: string | null;
  claude_consolidation_md: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Get business idea by project ID (1:1 relationship)
 */
export async function getBusinessIdea(
  projectId: string
): Promise<BusinessIdea | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("business_ideas")
    .select("*")
    .eq("project_id", projectId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to fetch business idea: ${error.message}`);
  }

  return data;
}

/**
 * Upsert business idea (create or update)
 * Per DATA_MODEL.md: project_id has UNIQUE constraint
 */
export async function upsertBusinessIdea(
  userId: string,
  projectId: string,
  data: {
    problem_statement?: string | null;
    target_audience?: string | null;
    proposed_solution?: string | null;
    key_differentiator?: string | null;
    description_example?: string | null;
    voice_note_url?: string | null;
    business_plan_url?: string | null;
  }
): Promise<BusinessIdea> {
  const supabase = await createServerSupabaseClient();

  const { data: result, error } = await supabase
    .from("business_ideas")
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
    throw new Error(`Failed to upsert business idea: ${error.message}`);
  }

  return result;
}

/**
 * Update Claude consolidation markdown
 * Per USER_FLOWS.md: Claude processes aggregated research
 */
export async function updateClaudeConsolidation(
  projectId: string,
  claudeConsolidationMd: string
): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("business_ideas")
    .update({ claude_consolidation_md: claudeConsolidationMd })
    .eq("project_id", projectId);

  if (error) {
    throw new Error(
      `Failed to update Claude consolidation: ${error.message}`
    );
  }
}
