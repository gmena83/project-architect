"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { createProject, deleteProject } from "@/lib/db/queries/projects";
import { createProjectSchema } from "@/lib/db/schemas";
import { serializeError } from "@/lib/errors";

/**
 * Project Server Actions
 * Per SKILLS.md: Server-side only mutations with Zod validation
 * Per USER_FLOWS.md: Initialize New Project → creates 'draft' project
 */

export async function initializeProject(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: "Authentication required. The Grid needs your credentials.",
    };
  }

  const rawData = {
    name: formData.get("name"),
    client_name: formData.get("client_name") || null,
    language: formData.get("language"),
    is_client_project: formData.get("is_client_project") === "on",
  };

  const parsed = createProjectSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    const project = await createProject(
      user.id,
      parsed.data.name,
      parsed.data.language,
      parsed.data.is_client_project,
      parsed.data.client_name || undefined,
    );

    revalidatePath("/dashboard");
    return { success: true, projectId: project.id };
  } catch (error) {
    const serialized = serializeError(error);

    // Check for unique constraint violation
    if (String(error).includes("unique_user_project_name")) {
      return {
        error: `A project named "${parsed.data.name}" already exists. The Grid remembers all names.`,
      };
    }

    return { error: serialized.error };
  }
}

export async function deleteProjectAction(projectId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  try {
    await deleteProject(projectId);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    const serialized = serializeError(error);
    return { error: serialized.error };
  }
}
