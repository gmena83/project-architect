import { createServerSupabaseClient } from "@/lib/auth/supabase-server";

/**
 * Project Integrations Database Queries
 * Per DATA_MODEL.md: 1:Many relationship with tech_stacks
 * Per USER_FLOWS.md Flow 3: Integration selection (Elevenlabs, PDF.co, etc.)
 */

export interface ProjectIntegration {
  id: string;
  tech_stack_id: string;
  user_id: string;
  integration_name: string;
  use_case_description: string | null;
  created_at: string;
}

/**
 * Get all integrations for a tech stack
 */
export async function getIntegrations(
  techStackId: string
): Promise<ProjectIntegration[]> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("project_integrations")
    .select("*")
    .eq("tech_stack_id", techStackId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch integrations: ${error.message}`);
  }

  return data || [];
}

/**
 * Insert an integration
 */
export async function insertIntegration(
  userId: string,
  techStackId: string,
  integrationName: string,
  useCaseDescription?: string | null
): Promise<ProjectIntegration> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("project_integrations")
    .insert({
      user_id: userId,
      tech_stack_id: techStackId,
      integration_name: integrationName,
      use_case_description: useCaseDescription || null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to insert integration: ${error.message}`);
  }

  return data;
}

/**
 * Delete an integration
 */
export async function deleteIntegration(id: string): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("project_integrations")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to delete integration: ${error.message}`);
  }
}
