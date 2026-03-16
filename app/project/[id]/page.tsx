import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { getProjectById } from "@/lib/db/queries/projects";

/**
 * Project Overview Page
 * Redirects to Step 1 (Idea & Research) by default
 */

export default async function ProjectPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const project = await getProjectById(params.id);
  if (!project) redirect("/dashboard");

  // Redirect to the appropriate step based on project status
  const stepMap: Record<string, string> = {
    draft: "idea",
    researching: "branding",
    branding: "architecture",
    architecting: "skills",
    completed: "finalize",
  };

  const targetStep = stepMap[project.status] || "idea";
  redirect(`/project/${params.id}/${targetStep}`);
}
