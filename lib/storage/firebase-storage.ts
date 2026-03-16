import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";
import { env } from "@/lib/config/env";

/**
 * Firebase Storage Configuration (Server-Side Only)
 * Bucket: brand-assets-prod
 * Per GOVERNANCE.md: Stores generated branding assets (Figma/Pomelli outputs)
 * Per TECH_STACK.md: Returns full HTTPS URLs
 */

// Initialize Firebase Admin (singleton pattern)
if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    }),
    storageBucket: env.FIREBASE_STORAGE_BUCKET,
  });
}

const storage = getStorage();
const BRANDING_BUCKET = env.FIREBASE_STORAGE_BUCKET; // brand-assets-prod

/**
 * Uploads a file buffer to Firebase Storage and returns the full HTTPS URL
 * @param fileBuffer - File content as Buffer
 * @param projectId - Project ID for folder structure
 * @param assetType - Asset type (logo, background, etc.)
 * @param fileExtension - File extension (.svg, .png, etc.)
 * @returns Full HTTPS Firebase Storage URL
 */
export async function uploadBrandingAsset(
  fileBuffer: Buffer,
  projectId: string,
  assetType: string,
  fileExtension: string
): Promise<string> {
  const fileName = `${projectId}/${assetType}-${crypto.randomUUID()}${fileExtension}`;
  const bucket = storage.bucket(BRANDING_BUCKET);
  const file = bucket.file(fileName);

  // Upload file
  await file.save(fileBuffer, {
    metadata: {
      contentType: getMimeType(fileExtension),
    },
  });

  // Make file publicly readable
  await file.makePublic();

  // Get full HTTPS URL
  const publicUrl = `https://storage.googleapis.com/${BRANDING_BUCKET}/${fileName}`;

  // Return full HTTPS URL per TECH_STACK.md requirement
  return publicUrl;
}

/**
 * Deletes a file from Firebase Storage
 * @param fileUrl - Full HTTPS URL of the file
 */
export async function deleteBrandingAsset(fileUrl: string): Promise<void> {
  // Extract file path from URL
  const url = new URL(fileUrl);
  const pathMatch = url.pathname.match(/\/[^/]+\/(.+)/);

  if (!pathMatch) {
    throw new Error("Invalid Firebase Storage URL format");
  }

  const filePath = pathMatch[1];
  const bucket = storage.bucket(BRANDING_BUCKET);
  const file = bucket.file(filePath);

  await file.delete();
}

/**
 * Gets the base URL for a project's branding assets folder
 * @param projectId - Project ID
 * @returns Base URL for the project folder
 */
export function getBrandingBaseUrl(projectId: string): string {
  return `https://storage.googleapis.com/${BRANDING_BUCKET}/${projectId}/`;
}

/**
 * Helper function to determine MIME type from file extension
 */
function getMimeType(extension: string): string {
  const mimeTypes: Record<string, string> = {
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".json": "application/json",
  };

  return mimeTypes[extension.toLowerCase()] || "application/octet-stream";
}
