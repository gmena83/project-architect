import { createServerSupabaseClient } from "@/lib/auth/supabase-server";

/**
 * Project Database Queries
 * Per DATA_MODEL.md: Projects table with status tracking
 * Per USER_FLOWS.md: Dashboard queries sortable by updated_at, filterable by status
 */

export type ProjectStatus = "draft" | "researching" | "branding" | "architecting" | "completed";

export interface Project {
  id: string;
  user_id: string;
  name: string;
  client_name: string | null;
  language: "English" | "Spanish";
  is_client_project: boolean;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

/**
 * Get all projects for the authenticated user
 * Sorted by updated_at DESC (most recently updated first)
 */
export async function getUserProjects(statusFilter?: ProjectStatus): Promise<Project[]> {
  const supabase = await createServerSupabaseClient();

  let query = supabase
    .from("projects")
    .select("*")
    .order("updated_at", { ascending: false });

  if (statusFilter) {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch projects: ${error.message}`);
  }

  return data || [];
}

/**
 * Get a single project by ID
 * RLS ensures user can only access their own projects
 */
export async function getProjectById(projectId: string): Promise<Project | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      // Not found
      return null;
    }
    throw new Error(`Failed to fetch project: ${error.message}`);
  }

  return data;
}

/**
 * Create a new project
 * Per USER_FLOWS.md: Creates with status = 'draft'
 */
export async function createProject(
  userId: string,
  name: string,
  language: "English" | "Spanish",
  isClientProject: boolean = false,
  clientName?: string
): Promise<Project> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("projects")
    .insert({
      user_id: userId,
      name,
      client_name: clientName || null,
      language,
      is_client_project: isClientProject,
      status: "draft",
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create project: ${error.message}`);
  }

  return data;
}

/**
 * Update project status
 * Per USER_FLOWS.md: Status progression through workflow
 */
export async function updateProjectStatus(
  projectId: string,
  status: ProjectStatus
): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("projects")
    .update({ status })
    .eq("id", projectId);

  if (error) {
    throw new Error(`Failed to update project status: ${error.message}`);
  }
}

/**
 * Delete a project
 * Per DATA_MODEL.md: CASCADE deletion will remove all related data
 */
export async function deleteProject(projectId: string): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);

  if (error) {
    throw new Error(`Failed to delete project: ${error.message}`);
  }
}

/**
 * Get project count by status for dashboard stats
 */
export async function getProjectStats(userId: string): Promise<Record<ProjectStatus, number>> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("projects")
    .select("status")
    .eq("user_id", userId);

  if (error) {
    throw new Error(`Failed to fetch project stats: ${error.message}`);
  }

  const stats: Record<ProjectStatus, number> = {
    draft: 0,
    researching: 0,
    branding: 0,
    architecting: 0,
    completed: 0,
  };

  data?.forEach((project) => {
    if (project.status in stats) {
      stats[project.status as ProjectStatus]++;
    }
  });

  return stats;
}
