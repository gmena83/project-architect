import { supabase, supabaseAdmin } from "@/lib/db/supabase-client";

/**
 * Supabase Storage Configuration
 * Bucket: ingestion-artifacts
 * Per GOVERNANCE.md: Stores user-uploaded research materials
 * Per TECH_STACK.md & DATA_MODEL.md: Returns full HTTPS URLs
 */

const INGESTION_BUCKET = "ingestion-artifacts";

/**
 * Uploads a file to Supabase Storage and returns the full HTTPS URL
 * @param file - File to upload
 * @param projectId - Project ID for folder structure
 * @returns Full HTTPS URL to the uploaded file
 */
export async function uploadIngestionArtifact(
  file: File,
  projectId: string
): Promise<string> {
  // Generate unique filename
  const fileName = `${projectId}/${crypto.randomUUID()}-${file.name}`;

  // Upload file
  const { data, error } = await supabase.storage
    .from(INGESTION_BUCKET)
    .upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(`Supabase upload failed: ${error.message}`);
  }

  // Get public URL (or signed URL for private buckets)
  const { data: urlData } = supabase.storage
    .from(INGESTION_BUCKET)
    .getPublicUrl(data.path);

  if (!urlData?.publicUrl) {
    throw new Error("Failed to generate public URL");
  }

  // Return full HTTPS URL per TECH_STACK.md requirement
  return urlData.publicUrl;
}

/**
 * Deletes a file from Supabase Storage
 * @param fileUrl - Full HTTPS URL of the file
 */
export async function deleteIngestionArtifact(fileUrl: string): Promise<void> {
  // Extract path from URL
  const url = new URL(fileUrl);
  const pathMatch = url.pathname.match(/\/storage\/v1\/object\/public\/[^/]+\/(.+)/);

  if (!pathMatch) {
    throw new Error("Invalid Supabase Storage URL format");
  }

  const filePath = pathMatch[1];

  const { error } = await supabaseAdmin.storage
    .from(INGESTION_BUCKET)
    .remove([filePath]);

  if (error) {
    throw new Error(`Supabase delete failed: ${error.message}`);
  }
}

/**
 * Generates a signed URL for temporary access to a private file
 * @param fileUrl - Full HTTPS URL of the file
 * @param expiresIn - Expiration time in seconds (default: 1 hour)
 * @returns Signed URL with expiration
 */
export async function getSignedUrl(
  fileUrl: string,
  expiresIn: number = 3600
): Promise<string> {
  const url = new URL(fileUrl);
  const pathMatch = url.pathname.match(/\/storage\/v1\/object\/public\/[^/]+\/(.+)/);

  if (!pathMatch) {
    throw new Error("Invalid Supabase Storage URL format");
  }

  const filePath = pathMatch[1];

  const { data, error } = await supabase.storage
    .from(INGESTION_BUCKET)
    .createSignedUrl(filePath, expiresIn);

  if (error || !data?.signedUrl) {
    throw new Error(`Failed to create signed URL: ${error?.message}`);
  }

  return data.signedUrl;
}
