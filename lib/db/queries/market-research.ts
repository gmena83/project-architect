import { createServerSupabaseClient } from "@/lib/auth/supabase-server";

/**
 * Market Research Database Queries
 * Per DATA_MODEL.md: 1:Many relationship with projects
 * Per USER_FLOWS.md Flow 1: Parallel Perplexity + Gemini research
 */

export type ResearchSourceType =
  | "perplexity"
  | "gemini"
  | "webcrawl"
  | "ai_persona";

export interface MarketResearch {
  id: string;
  project_id: string;
  user_id: string;
  source_type: ResearchSourceType;
  raw_data: Record<string, unknown> | null;
  summary_md: string | null;
  created_at: string;
}

/**
 * Get all research entries for a project
 */
export async function getResearchByProject(
  projectId: string
): Promise<MarketResearch[]> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("market_research")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch market research: ${error.message}`);
  }

  return data || [];
}

/**
 * Insert a research entry
 * Per USER_FLOWS.md: Stores raw_data and summary_md per source_type
 */
export async function insertResearch(
  userId: string,
  projectId: string,
  sourceType: ResearchSourceType,
  rawData: Record<string, unknown> | null,
  summaryMd: string | null
): Promise<MarketResearch> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("market_research")
    .insert({
      user_id: userId,
      project_id: projectId,
      source_type: sourceType,
      raw_data: rawData,
      summary_md: summaryMd,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to insert market research: ${error.message}`);
  }

  return data;
}

/**
 * Delete all research for a project (for re-running research)
 */
export async function deleteResearchByProject(
  projectId: string
): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("market_research")
    .delete()
    .eq("project_id", projectId);

  if (error) {
    throw new Error(`Failed to delete market research: ${error.message}`);
  }
}
