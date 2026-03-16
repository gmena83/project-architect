"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import {
  upsertBrandingProfile,
  updatePomelliBrandbook,
  updateFirebaseBaseUrl,
  getBrandingProfile,
} from "@/lib/db/queries/branding-profiles";
import { insertAsset, deleteAssetByType } from "@/lib/db/queries/branding-assets";
import { updateProjectStatus } from "@/lib/db/queries/projects";
import { brandingProfileSchema } from "@/lib/db/schemas";
import { generateBrandbook, generateBrandingAssets } from "@/lib/ai/mcp-stubs";
import { uploadBrandingAsset, getBrandingBaseUrl } from "@/lib/storage/firebase-storage";
import { serializeError } from "@/lib/errors";

/**
 * Branding & Asset Generation Server Actions
 * Per USER_FLOWS.md Flow 2: Style definition → Brandbook → Asset generation
 * Per SKILLS.md: All API calls server-side only
 */

/**
 * Save branding profile (style definition form)
 */
export async function saveBrandingProfile(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  const rawData = {
    project_id: formData.get("project_id"),
    brand_name: formData.get("brand_name"),
    design_style: formData.get("design_style") || null,
    communication_style: formData.get("communication_style") || null,
    brand_website: formData.get("brand_website") || null,
  };

  const parsed = brandingProfileSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    await upsertBrandingProfile(user.id, parsed.data.project_id, {
      brand_name: parsed.data.brand_name,
      design_style: parsed.data.design_style,
      communication_style: parsed.data.communication_style,
      brand_website: parsed.data.brand_website,
    });

    revalidatePath(`/project/${parsed.data.project_id}`);
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error };
  }
}

/**
 * Generate brandbook via Pomelli MCP
 * Per USER_FLOWS.md: Updates branding_profiles.pomelli_brandbook_md
 */
export async function generateBrandbookAction(projectId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    const profile = await getBrandingProfile(projectId);
    if (!profile || !profile.brand_name) {
      return { error: "Define a brand name first. The Grid needs a name to work with." };
    }

    const result = await generateBrandbook(
      profile.brand_name,
      profile.design_style
    );

    await updatePomelliBrandbook(projectId, result.brandbook_md);

    revalidatePath(`/project/${projectId}`);
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error, isRetryable: serialized.isRetryable };
  }
}

/**
 * Generate branding assets via Figma MCP + upload to Firebase
 * Per USER_FLOWS.md:
 *   1. Call Figma MCP for assets
 *   2. Upload to Firebase Storage
 *   3. Save URLs to branding_assets
 *   4. Update project status to 'branding'
 */
export async function generateAssetsAction(projectId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    const profile = await getBrandingProfile(projectId);
    if (!profile || !profile.brand_name) {
      return { error: "Define a brand name first. The Grid needs a name to generate assets." };
    }

    const result = await generateBrandingAssets(
      profile.brand_name,
      profile.design_style
    );

    const failedAssets: string[] = [];

    // Upload each asset to Firebase and save to DB
    for (const asset of result.assets) {
      if (asset.status === "failed") {
        failedAssets.push(asset.asset_type);
        continue;
      }

      try {
        const firebasePath = await uploadBrandingAsset(
          asset.buffer,
          projectId,
          asset.asset_type,
          asset.file_extension
        );

        await insertAsset(user.id, profile.id, asset.asset_type, firebasePath);
      } catch (uploadError) {
        failedAssets.push(asset.asset_type);
        console.error(
          `Failed to upload ${asset.asset_type}:`,
          uploadError
        );
      }
    }

    // Update Firebase base URL
    const baseUrl = getBrandingBaseUrl(projectId);
    await updateFirebaseBaseUrl(projectId, baseUrl);

    // Update project status
    await updateProjectStatus(projectId, "branding");

    revalidatePath(`/project/${projectId}`);

    if (failedAssets.length > 0) {
      return {
        success: true,
        warnings: [`Failed assets: ${failedAssets.join(", ")}. Use "Regenerate" to retry.`],
      };
    }

    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error, isRetryable: serialized.isRetryable };
  }
}

/**
 * Regenerate a specific failed asset
 * Per USER_FLOWS.md: "Regenerate Failed Assets" targets specific asset_type
 */
export async function regenerateAssetAction(
  projectId: string,
  assetType: "logo" | "landing_page" | "background" | "header" | "footer"
) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    const profile = await getBrandingProfile(projectId);
    if (!profile) {
      return { error: "No branding profile found." };
    }

    // Delete existing failed asset
    await deleteAssetByType(profile.id, assetType);

    // Re-generate just this asset type
    const result = await generateBrandingAssets(
      profile.brand_name || "Unnamed",
      profile.design_style
    );

    const targetAsset = result.assets.find(
      (a) => a.asset_type === assetType
    );
    if (!targetAsset || targetAsset.status === "failed") {
      return { error: `Failed to regenerate ${assetType}. Try again.` };
    }

    const firebasePath = await uploadBrandingAsset(
      targetAsset.buffer,
      projectId,
      targetAsset.asset_type,
      targetAsset.file_extension
    );

    await insertAsset(user.id, profile.id, assetType, firebasePath);

    revalidatePath(`/project/${projectId}`);
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error, isRetryable: true };
  }
}
