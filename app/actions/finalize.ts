"use server";

import { revalidatePath } from "next/cache";
import { readFile } from "fs/promises";
import { join } from "path";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { getProjectById, updateProjectStatus } from "@/lib/db/queries/projects";
import { getBusinessIdea } from "@/lib/db/queries/business-ideas";
import { getTechStack } from "@/lib/db/queries/tech-stacks";
import { getIntegrations } from "@/lib/db/queries/integrations";
import { getSkills } from "@/lib/db/queries/skills";
import { getBrandingProfile } from "@/lib/db/queries/branding-profiles";
import { upsertOutput, getOutputs } from "@/lib/db/queries/final-outputs";
import { generateFinalOutputs } from "@/lib/ai/claude";
import { serializeError } from "@/lib/errors";
import { finalOutputFileTypes } from "@/lib/db/schemas";
import type { FinalOutputFileType } from "@/lib/db/schemas";

/**
 * Finalization & Output Generation Server Actions
 * Per USER_FLOWS.md Flow 5: Compile Blueprint → Generate Markdown → Download
 * Per orchestration_files.md: Generates all 14 architecture files
 * Per SKILLS.md: gray-matter for YAML frontmatter, jszip for ZIP generation
 */

/**
 * Compile Blueprint: aggregate all data + Claude markdown generation
 * Per USER_FLOWS.md: Aggregates business_ideas, branding_profiles, tech_stacks, 
 *   project_integrations, project_skills → final_outputs
 */
export async function compileBlueprintAction(projectId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    const project = await getProjectById(projectId);
    if (!project) {
      return { error: "Project not found." };
    }

    const businessIdea = await getBusinessIdea(projectId);
    if (!businessIdea) {
      return { error: "No business idea found. Complete Step 1 first." };
    }

    const techStack = await getTechStack(projectId);
    if (!techStack) {
      return { error: "No tech stack found. Complete Step 3 first." };
    }

    const integrations = await getIntegrations(techStack.id);
    const skills = await getSkills(projectId);
    const brandingProfile = await getBrandingProfile(projectId);

    // Generate all 14 final outputs via Claude
    const outputs = await generateFinalOutputs({
      projectName: project.name,
      projectLanguage: project.language || "English",
      businessIdea,
      brandingProfile: brandingProfile
        ? {
            brand_name: brandingProfile.brand_name,
            design_style: brandingProfile.design_style,
            communication_style: brandingProfile.communication_style,
            brand_website: brandingProfile.brand_website,
            pomelli_brandbook_md: brandingProfile.pomelli_brandbook_md,
          }
        : null,
      techStack,
      integrations,
      skills: skills.map((s) => ({
        skill_name: s.skill_name,
        description: s.description,
      })),
    });

    // Upsert each output to DB
    for (const fileType of finalOutputFileTypes) {
      if (outputs[fileType]) {
        await upsertOutput(user.id, projectId, fileType, outputs[fileType]);
      }
    }

    // Update project status to completed
    await updateProjectStatus(projectId, "completed");

    revalidatePath(`/project/${projectId}`);
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error, isRetryable: serialized.isRetryable };
  }
}

/**
 * Generate ZIP download of all final outputs
 * Per TECH_STACK.md: Uses jszip (whitelisted)
 * Per SKILLS.md: Server-side ZIP generation
 * 
 * Returns base64-encoded ZIP for client download.
 * Includes orchestration_files.md as a manifest/index.
 */
export async function generateZipDownloadAction(projectId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    const project = await getProjectById(projectId);
    if (!project) {
      return { error: "Project not found." };
    }

    const outputs = await getOutputs(projectId);
    if (outputs.length === 0) {
      return { error: "No outputs generated. Compile the blueprint first." };
    }

    // Dynamically import jszip (tree-shake friendly)
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();

    // Add each output as a markdown file (e.g., AGENTS.md, BRAND_VOICE.md)
    for (const output of outputs) {
      const fileName = `${output.file_type}.md`;
      zip.file(fileName, output.content_md);
    }

    // Add orchestration_files.md as index/manifest
    try {
      const orchestrationPath = join(process.cwd(), "..", "orchestration_files.md");
      const orchestrationContent = await readFile(orchestrationPath, "utf-8");
      zip.file("orchestration_files.md", orchestrationContent);
    } catch {
      // If orchestration_files.md is not found at relative path, skip silently
      console.warn("orchestration_files.md not found, skipping inclusion in ZIP.");
    }

    // Generate ZIP as base64
    const zipBase64 = await zip.generateAsync({ type: "base64" });

    return {
      success: true,
      zipBase64,
      fileName: `${project.name.replace(/\s+/g, "-").toLowerCase()}-blueprint.zip`,
    };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error };
  }
}

