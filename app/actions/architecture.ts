"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { upsertTechStack, getTechStack } from "@/lib/db/queries/tech-stacks";
import {
  insertIntegration,
  deleteIntegration,
} from "@/lib/db/queries/integrations";
import { updateProjectStatus } from "@/lib/db/queries/projects";
import { getBusinessIdea } from "@/lib/db/queries/business-ideas";
import { techStackSchema, integrationSchema } from "@/lib/db/schemas";
import { recommendTechStack } from "@/lib/ai/claude";
import { serializeError } from "@/lib/errors";

/**
 * Architecture & Integration Server Actions
 * Per USER_FLOWS.md Flow 3: Tech Stack selection + Integration management
 */

/**
 * Get AI-recommended tech stack based on Claude consolidation
 */
export async function getAiRecommendation(projectId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    const businessIdea = await getBusinessIdea(projectId);
    if (!businessIdea?.claude_consolidation_md) {
      return {
        error: "Complete research first. The Grid needs data to recommend a stack.",
      };
    }

    const recommendation = await recommendTechStack(
      businessIdea.claude_consolidation_md
    );

    return { success: true, recommendation };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error, isRetryable: serialized.isRetryable };
  }
}

/**
 * Save tech stack (AI-recommended or manual override)
 */
export async function saveTechStackAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  const rawData = {
    project_id: formData.get("project_id"),
    frontend: formData.get("frontend") || null,
    backend: formData.get("backend") || null,
    database: formData.get("database") || null,
    hosting: formData.get("hosting") || null,
    timeline_scope: formData.get("timeline_scope") || null,
    privacy_requirements: formData.get("privacy_requirements") || null,
    is_ai_recommended: formData.get("is_ai_recommended") === "true",
  };

  const parsed = techStackSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    const stack = await upsertTechStack(user.id, parsed.data.project_id, {
      frontend: parsed.data.frontend,
      backend: parsed.data.backend,
      database: parsed.data.database,
      hosting: parsed.data.hosting,
      timeline_scope: parsed.data.timeline_scope,
      privacy_requirements: parsed.data.privacy_requirements,
      is_ai_recommended: parsed.data.is_ai_recommended,
    });

    revalidatePath(`/project/${parsed.data.project_id}`);
    return { success: true, techStackId: stack.id };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error };
  }
}

/**
 * Add an integration to the project
 */
export async function addIntegrationAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  const rawData = {
    tech_stack_id: formData.get("tech_stack_id"),
    integration_name: formData.get("integration_name"),
    use_case_description: formData.get("use_case_description") || null,
  };

  const parsed = integrationSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    await insertIntegration(
      user.id,
      parsed.data.tech_stack_id,
      parsed.data.integration_name,
      parsed.data.use_case_description
    );

    revalidatePath(`/project`);
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error };
  }
}

/**
 * Remove an integration
 */
export async function removeIntegrationAction(integrationId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    await deleteIntegration(integrationId);
    revalidatePath(`/project`);
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error };
  }
}

/**
 * Finalize architecture step — update project status
 */
export async function finalizeArchitectureAction(projectId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    const stack = await getTechStack(projectId);
    if (!stack) {
      return { error: "Define a tech stack first." };
    }

    await updateProjectStatus(projectId, "architecting");
    revalidatePath(`/project/${projectId}`);
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error };
  }
}
