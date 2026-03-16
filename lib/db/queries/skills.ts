import { createServerSupabaseClient } from "@/lib/auth/supabase-server";

/**
 * Project Skills Database Queries
 * Per DATA_MODEL.md: 1:Many relationship with projects
 * Per USER_FLOWS.md Flow 4: Skill Definition
 */

export interface ProjectSkill {
  id: string;
  project_id: string;
  user_id: string;
  skill_name: string;
  description: string | null;
  created_at: string;
}

/**
 * Get all skills for a project
 */
export async function getSkills(
  projectId: string
): Promise<ProjectSkill[]> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("project_skills")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch skills: ${error.message}`);
  }

  return data || [];
}

/**
 * Insert a skill
 */
export async function insertSkill(
  userId: string,
  projectId: string,
  skillName: string,
  description?: string | null
): Promise<ProjectSkill> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("project_skills")
    .insert({
      user_id: userId,
      project_id: projectId,
      skill_name: skillName,
      description: description || null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to insert skill: ${error.message}`);
  }

  return data;
}

/**
 * Update a skill
 */
export async function updateSkill(
  id: string,
  data: {
    skill_name?: string;
    description?: string | null;
  }
): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("project_skills")
    .update(data)
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to update skill: ${error.message}`);
  }
}

/**
 * Delete a skill
 */
export async function deleteSkill(id: string): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("project_skills")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to delete skill: ${error.message}`);
  }
}

/**
 * Bulk insert skills (for auto-suggest)
 */
export async function bulkInsertSkills(
  userId: string,
  projectId: string,
  skills: { skill_name: string; description?: string | null }[]
): Promise<ProjectSkill[]> {
  const supabase = await createServerSupabaseClient();

  const rows = skills.map((s) => ({
    user_id: userId,
    project_id: projectId,
    skill_name: s.skill_name,
    description: s.description || null,
  }));

  const { data, error } = await supabase
    .from("project_skills")
    .insert(rows)
    .select();

  if (error) {
    throw new Error(`Failed to bulk insert skills: ${error.message}`);
  }

  return data || [];
}
