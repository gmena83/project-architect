import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/supabase-server";
import { getProjectById } from "@/lib/db/queries/projects";
import { getTechStack } from "@/lib/db/queries/tech-stacks";
import { getIntegrations } from "@/lib/db/queries/integrations";
import { TechStackForm } from "./TechStackForm";

/**
 * Step 3: Architecture — Flynn.dude
 */

export default async function ArchitecturePage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const project = await getProjectById(params.id);
  if (!project) redirect("/dashboard");

  const techStack = await getTechStack(params.id);
  const integrations = techStack ? await getIntegrations(techStack.id) : [];

  return (
    <div>
      <h1 className="heading-section mb-1">
        <span className="text-muted font-mono text-sm mr-2">{"//"}</span>
        ARCHITECTURE & INTEGRATIONS
      </h1>
      <p className="text-body text-muted mb-8">
        Define the tech stack and choose integrations. The AI focus group is standing by.
      </p>

      <TechStackForm
        projectId={params.id}
        existingStack={
          techStack
            ? {
                id: techStack.id,
                frontend: techStack.frontend,
                backend: techStack.backend,
                database: techStack.database,
                hosting: techStack.hosting,
                timeline_scope: techStack.timeline_scope,
                privacy_requirements: techStack.privacy_requirements,
                is_ai_recommended: techStack.is_ai_recommended,
              }
            : null
        }
        integrations={integrations.map((i) => ({
          id: i.id,
          integration_name: i.integration_name,
          use_case_description: i.use_case_description,
        }))}
      />
    </div>
  );
}
