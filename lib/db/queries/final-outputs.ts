import { createServerSupabaseClient } from "@/lib/auth/supabase-server";
import type { FinalOutputFileType } from "@/lib/db/schemas";

/**
 * Final Outputs Database Queries
 * Per DATA_MODEL.md: 1:Many relationship with projects
 * Per USER_FLOWS.md Flow 5: Finalization & Output Generation
 */

export interface FinalOutput {
  id: string;
  project_id: string;
  user_id: string;
  file_type: FinalOutputFileType;
  content_md: string;
  created_at: string;
  updated_at: string;
}

/**
 * Get all outputs for a project
 */
export async function getOutputs(
  projectId: string
): Promise<FinalOutput[]> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("final_outputs")
    .select("*")
    .eq("project_id", projectId)
    .order("file_type", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch final outputs: ${error.message}`);
  }

  return data || [];
}

/**
 * Get a specific output by project and file type
 */
export async function getOutputByType(
  projectId: string,
  fileType: FinalOutputFileType
): Promise<FinalOutput | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("final_outputs")
    .select("*")
    .eq("project_id", projectId)
    .eq("file_type", fileType)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to fetch final output: ${error.message}`);
  }

  return data;
}

/**
 * Upsert a final output
 * Per DATA_MODEL.md: UNIQUE constraint on (project_id, file_type)
 */
export async function upsertOutput(
  userId: string,
  projectId: string,
  fileType: FinalOutputFileType,
  contentMd: string
): Promise<FinalOutput> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("final_outputs")
    .upsert(
      {
        user_id: userId,
        project_id: projectId,
        file_type: fileType,
        content_md: contentMd,
      },
      { onConflict: "project_id,file_type" }
    )
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to upsert final output: ${error.message}`);
  }

  return data;
}
