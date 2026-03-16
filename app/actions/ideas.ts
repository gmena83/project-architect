"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { upsertBusinessIdea, updateClaudeConsolidation } from "@/lib/db/queries/business-ideas";
import { insertResearch, deleteResearchByProject } from "@/lib/db/queries/market-research";
import { updateProjectStatus } from "@/lib/db/queries/projects";
import { getBusinessIdea } from "@/lib/db/queries/business-ideas";
import { getResearchByProject } from "@/lib/db/queries/market-research";
import { businessIdeaSchema } from "@/lib/db/schemas";
import { uploadIngestionArtifact } from "@/lib/storage/supabase-storage";
import { executePerplexityResearch } from "@/lib/ai/perplexity";
import { executeGeminiResearch } from "@/lib/ai/gemini";
import { consolidateResearch } from "@/lib/ai/claude";
import { serializeError } from "@/lib/errors";

/**
 * Idea Ingestion & Research Server Actions
 * Per USER_FLOWS.md Flow 1: Capture raw idea → Research → Claude consolidation
 * Per SKILLS.md: All AI calls server-side only
 */

/**
 * Save business idea (text fields + file uploads)
 * Per USER_FLOWS.md: Upload files to Supabase Storage, save text to DB
 */
export async function saveBusinessIdea(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  const rawData = {
    project_id: formData.get("project_id"),
    problem_statement: formData.get("problem_statement") || null,
    target_audience: formData.get("target_audience") || null,
    proposed_solution: formData.get("proposed_solution") || null,
    key_differentiator: formData.get("key_differentiator") || null,
    description_example: formData.get("description_example") || null,
  };

  const parsed = businessIdeaSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    let voiceNoteUrl: string | null = null;
    let businessPlanUrl: string | null = null;

    // Handle voice note upload
    const voiceNoteFile = formData.get("voice_note") as File | null;
    if (voiceNoteFile && voiceNoteFile.size > 0) {
      voiceNoteUrl = await uploadIngestionArtifact(
        voiceNoteFile,
        parsed.data.project_id
      );
    }

    // Handle business plan upload
    const businessPlanFile = formData.get("business_plan") as File | null;
    if (businessPlanFile && businessPlanFile.size > 0) {
      businessPlanUrl = await uploadIngestionArtifact(
        businessPlanFile,
        parsed.data.project_id
      );
    }

    await upsertBusinessIdea(user.id, parsed.data.project_id, {
      problem_statement: parsed.data.problem_statement,
      target_audience: parsed.data.target_audience,
      proposed_solution: parsed.data.proposed_solution,
      description_example: parsed.data.description_example,
      voice_note_url: voiceNoteUrl,
      business_plan_url: businessPlanUrl,
    });

    revalidatePath(`/project/${parsed.data.project_id}`);
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error };
  }
}

/**
 * Execute market research (parallel Perplexity + Gemini → Claude consolidation)
 * Per USER_FLOWS.md: 
 *   1. Parallel API calls to Perplexity + Gemini
 *   2. Save to market_research  
 *   3. Claude consolidates all research
 *   4. Update business_ideas.claude_consolidation_md
 *   5. Update project status to 'researching'
 */
export async function executeResearch(projectId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    // Get the business idea for research context
    const businessIdea = await getBusinessIdea(projectId);
    if (!businessIdea) {
      return { error: "No business idea found. Describe, then research. The Grid needs input." };
    }

    const query = [
      businessIdea.problem_statement && `Problem: ${businessIdea.problem_statement}`,
      businessIdea.target_audience && `Target Audience: ${businessIdea.target_audience}`,
    ]
      .filter(Boolean)
      .join("\n");

    if (!query) {
      return { error: "No problem statement or target audience. The Grid needs details to research." };
    }

    // Clear previous research for re-runs
    await deleteResearchByProject(projectId);

    // Execute parallel research (Perplexity + Gemini)
    const [perplexityResult, geminiResult] = await Promise.allSettled([
      executePerplexityResearch(query),
      executeGeminiResearch(query),
    ]);

    const errors: string[] = [];

    // Save Perplexity results
    if (perplexityResult.status === "fulfilled") {
      await insertResearch(
        user.id,
        projectId,
        "perplexity",
        perplexityResult.value.raw_data,
        perplexityResult.value.summary_md
      );
    } else {
      errors.push(`Perplexity: ${perplexityResult.reason}`);
      // Save partial data so developer can inspect
      await insertResearch(user.id, projectId, "perplexity", {
        error: String(perplexityResult.reason),
      }, null);
    }

    // Save Gemini results
    if (geminiResult.status === "fulfilled") {
      await insertResearch(
        user.id,
        projectId,
        "gemini",
        geminiResult.value.raw_data,
        geminiResult.value.summary_md
      );
    } else {
      errors.push(`Gemini: ${geminiResult.reason}`);
      await insertResearch(user.id, projectId, "gemini", {
        error: String(geminiResult.reason),
      }, null);
    }

    // If both failed, return error
    if (
      perplexityResult.status === "rejected" &&
      geminiResult.status === "rejected"
    ) {
      return {
        error: `All research APIs failed. The Grid persists the raw errors.\n${errors.join("\n")}`,
        isRetryable: true,
      };
    }

    // Claude consolidation
    const researchEntries = await getResearchByProject(projectId);
    const consolidation = await consolidateResearch(businessIdea, researchEntries);
    await updateClaudeConsolidation(projectId, consolidation);

    // Update project status
    await updateProjectStatus(projectId, "researching");

    revalidatePath(`/project/${projectId}`);
    return {
      success: true,
      warnings: errors.length > 0 ? errors : undefined,
    };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error, isRetryable: serialized.isRetryable };
  }
}
