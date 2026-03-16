import { createServerSupabaseClient } from "@/lib/auth/supabase-server";

/**
 * Branding Assets Database Queries
 * Per DATA_MODEL.md: 1:Many relationship with branding_profiles
 * Per USER_FLOWS.md Flow 2: Figma MCP generated assets stored in Firebase
 */

export type BrandingAssetType =
  | "logo"
  | "landing_page"
  | "background"
  | "header"
  | "footer";

export interface BrandingAsset {
  id: string;
  branding_profile_id: string;
  user_id: string;
  asset_type: BrandingAssetType;
  firebase_url: string;
  status?: "success" | "failed";
  created_at: string;
}

/**
 * Get all assets for a branding profile
 */
export async function getAssetsByProfile(
  profileId: string
): Promise<BrandingAsset[]> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("branding_assets")
    .select("*")
    .eq("branding_profile_id", profileId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch branding assets: ${error.message}`);
  }

  return data || [];
}

/**
 * Insert a branding asset
 * Per GOVERNANCE.md: firebase_url stores relative storage path
 */
export async function insertAsset(
  userId: string,
  profileId: string,
  assetType: BrandingAssetType,
  firebasePath: string
): Promise<BrandingAsset> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("branding_assets")
    .insert({
      user_id: userId,
      branding_profile_id: profileId,
      asset_type: assetType,
      firebase_url: firebasePath,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to insert branding asset: ${error.message}`);
  }

  return data;
}

/**
 * Delete assets by profile (for regeneration)
 */
export async function deleteAssetsByProfile(
  profileId: string
): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("branding_assets")
    .delete()
    .eq("branding_profile_id", profileId);

  if (error) {
    throw new Error(`Failed to delete branding assets: ${error.message}`);
  }
}

/**
 * Delete a specific asset by type (for targeted regeneration)
 * Per USER_FLOWS.md: "Regenerate Failed Assets" targets specific asset_type
 */
export async function deleteAssetByType(
  profileId: string,
  assetType: BrandingAssetType
): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("branding_assets")
    .delete()
    .eq("branding_profile_id", profileId)
    .eq("asset_type", assetType);

  if (error) {
    throw new Error(`Failed to delete branding asset: ${error.message}`);
  }
}
