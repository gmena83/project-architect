"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import {
  insertSkill,
  updateSkill,
  deleteSkill,
  bulkInsertSkills,
} from "@/lib/db/queries/skills";
import { getTechStack } from "@/lib/db/queries/tech-stacks";
import { getIntegrations } from "@/lib/db/queries/integrations";
import { skillSchema } from "@/lib/db/schemas";
import { suggestSkills } from "@/lib/ai/claude";
import { serializeError } from "@/lib/errors";

/**
 * Skill Definition Server Actions
 * Per USER_FLOWS.md Flow 4: Auto-suggest + manual editing of skills
 */

/**
 * Auto-suggest skills based on tech stack and integrations
 * Per USER_FLOWS.md: System auto-suggests required skills
 */
export async function autoSuggestSkillsAction(projectId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    const techStack = await getTechStack(projectId);
    if (!techStack) {
      return { error: "Define a tech stack first. The Grid needs context for skill suggestions." };
    }

    const integrations = await getIntegrations(techStack.id);
    const suggestions = await suggestSkills(techStack, integrations);

    // Bulk insert suggested skills
    const inserted = await bulkInsertSkills(
      user.id,
      projectId,
      suggestions.map((s) => ({
        skill_name: s.skill_name,
        description: s.description,
      }))
    );

    revalidatePath(`/project/${projectId}`);
    return { success: true, count: inserted.length };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error, isRetryable: serialized.isRetryable };
  }
}

/**
 * Add a single skill manually
 */
export async function addSkillAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  const rawData = {
    project_id: formData.get("project_id"),
    skill_name: formData.get("skill_name"),
    description: formData.get("description") || null,
  };

  const parsed = skillSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    await insertSkill(
      user.id,
      parsed.data.project_id,
      parsed.data.skill_name,
      parsed.data.description
    );

    revalidatePath(`/project/${parsed.data.project_id}`);
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error };
  }
}

/**
 * Update an existing skill
 */
export async function updateSkillAction(
  skillId: string,
  data: { skill_name?: string; description?: string | null }
) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    await updateSkill(skillId, data);
    revalidatePath(`/project`);
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error };
  }
}

/**
 * Remove a skill
 */
export async function removeSkillAction(skillId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    await deleteSkill(skillId);
    revalidatePath(`/project`);
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error };
  }
}
