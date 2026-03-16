import { createServerSupabaseClient } from "@/lib/auth/supabase-server";

/**
 * Branding Profiles Database Queries
 * Per DATA_MODEL.md: 1:1 relationship with projects
 * Per USER_FLOWS.md Flow 2: Branding & Asset Generation
 */

export interface BrandingProfile {
  id: string;
  project_id: string;
  user_id: string;
  brand_name: string | null;
  design_style: string | null;
  communication_style: string | null;
  brand_website: string | null;
  pomelli_brandbook_md: string | null;
  firebase_base_url: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Get branding profile by project ID (1:1 relationship)
 */
export async function getBrandingProfile(
  projectId: string
): Promise<BrandingProfile | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("branding_profiles")
    .select("*")
    .eq("project_id", projectId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to fetch branding profile: ${error.message}`);
  }

  return data;
}

/**
 * Upsert branding profile
 * Per DATA_MODEL.md: project_id has UNIQUE constraint
 */
export async function upsertBrandingProfile(
  userId: string,
  projectId: string,
  data: {
    brand_name?: string | null;
    design_style?: string | null;
    communication_style?: string | null;
    brand_website?: string | null;
  }
): Promise<BrandingProfile> {
  const supabase = await createServerSupabaseClient();

  const { data: result, error } = await supabase
    .from("branding_profiles")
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
    throw new Error(`Failed to upsert branding profile: ${error.message}`);
  }

  return result;
}

/**
 * Update Pomelli brandbook markdown
 */
export async function updatePomelliBrandbook(
  projectId: string,
  pomelliBookMd: string
): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("branding_profiles")
    .update({ pomelli_brandbook_md: pomelliBookMd })
    .eq("project_id", projectId);

  if (error) {
    throw new Error(`Failed to update Pomelli brandbook: ${error.message}`);
  }
}

/**
 * Update Firebase base URL for project assets
 */
export async function updateFirebaseBaseUrl(
  projectId: string,
  firebaseBaseUrl: string
): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("branding_profiles")
    .update({ firebase_base_url: firebaseBaseUrl })
    .eq("project_id", projectId);

  if (error) {
    throw new Error(`Failed to update Firebase base URL: ${error.message}`);
  }
}
